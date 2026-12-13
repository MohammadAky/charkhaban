import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Product } from '@/payload-types'
import type { Payload } from 'payload'

type ReferenceAsset = {
  filename: string
  role: 'hero' | 'diagram' | 'catalogue' | 'gallery'
  alt: string
  originalSha256: string
  originalName: string
}

type ReferenceProduct = {
  slug: string
  title: string
  excerpt: string
  sections: { heading: string; paragraphs: string[] }[]
  specifications: { label: string; value: string; unit?: string }[]
  applications: { title: string; description: string }[]
  sourceGroup: string
}

type ManifestProduct = {
  slug: string
  sourceGroup: string
  assets: ReferenceAsset[]
  docSha256: string
  docName: string
}

type ImportState = Record<string, { updatedAt: string; sourceHash: string }>
const locale = 'fa' as const
const context = { disableRevalidate: true }
const expectedProductCount = 10
const backupDirectory = path.resolve(process.cwd(), '.content-backups')
const referencesDirectory = path.resolve(process.cwd(), 'public/reference-materials')
const statePath = path.join(backupDirectory, 'reference-import-state.json')

const sha256Pattern = /^[a-f0-9]{64}$/i
const mimeTypes: Record<string, string> = {
  '.avif': 'image/avif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

function digest(value: string | Buffer) {
  return createHash('sha256').update(value).digest('hex')
}

function lexicalText(text: string) {
  return {
    type: 'text' as const, version: 1, detail: 0, format: 0, mode: 'normal' as const, style: '', text,
  }
}

function lexicalHeading(text: string) {
  return {
    type: 'heading' as const, tag: 'h2' as const, version: 1, direction: 'rtl' as const, format: '' as const, indent: 0,
    children: [lexicalText(text)],
  }
}

function lexicalParagraph(text: string) {
  return {
    type: 'paragraph' as const, version: 1, direction: 'rtl' as const, format: '' as const, indent: 0,
    children: [lexicalText(text)],
  }
}

function contentFor(product: ReferenceProduct) {
  const children = product.sections.flatMap(({ heading, paragraphs }) => [
    lexicalHeading(heading),
    ...paragraphs.map(lexicalParagraph),
  ])
  children.push(
    lexicalHeading('یادداشت درباره اطلاعات مرجع'),
    lexicalParagraph(
      'این محتوا براساس اطلاعات و منابع مرجع ارائه‌شده توسط چرخابان تنظیم شده است. مقادیر فنی ذکرشده به مدل یا مشخصات همان مرجع مربوط‌اند و برای انتخاب نهایی باید با شرایط و نیازهای پروژه تطبیق داده شوند. تصاویر همراه، تصاویر مرجع ارائه‌شده توسط چرخابان هستند.',
    ),
  )
  return {
    root: {
      type: 'root' as const, version: 1, direction: 'rtl' as const, format: '' as const, indent: 0, children,
    },
  }
}

async function loadJSON<T>(filename: string): Promise<T> {
  return JSON.parse(await readFile(filename, 'utf8')) as T
}

async function referenceRecords() {
  const base = path.resolve(process.cwd(), 'src/cms/seed')
  const [first, second, manifest] = await Promise.all([
    loadJSON<ReferenceProduct[]>(path.join(base, 'references-a.json')),
    loadJSON<ReferenceProduct[]>(path.join(base, 'references-b.json')),
    loadJSON<ManifestProduct[]>(path.resolve(process.cwd(), 'public/reference-materials/manifest.json')),
  ])
  return { products: [...first, ...second], manifest }
}

function validateSource(products: ReferenceProduct[], manifest: ManifestProduct[]) {
  if (products.length !== expectedProductCount) {
    throw new Error(`Expected ${expectedProductCount} reference products; found ${products.length}.`)
  }
  if (manifest.length !== expectedProductCount) {
    throw new Error(`Expected ${expectedProductCount} manifest entries; found ${manifest.length}.`)
  }
  const productSlugs = new Set<string>()
  for (const product of products) {
    if (!product.slug || productSlugs.has(product.slug)) throw new Error(`Missing or duplicate reference slug: ${product.slug || '(empty)'}`)
    productSlugs.add(product.slug)
    if (!product.title || !product.excerpt || !product.sourceGroup || !product.sections.length) {
      throw new Error(`Reference ${product.slug} is missing required content.`)
    }
  }

  const manifestBySlug = new Map<string, ManifestProduct>()
  const filenames = new Set<string>()
  for (const entry of manifest) {
    if (!entry.slug || manifestBySlug.has(entry.slug)) throw new Error(`Missing or duplicate manifest slug: ${entry.slug || '(empty)'}`)
    if (!sha256Pattern.test(entry.docSha256) || !entry.docName || !entry.assets.length) {
      throw new Error(`Manifest entry ${entry.slug} is missing its document hash or assets.`)
    }
    const heroAssets = entry.assets.filter(({ role }) => role === 'hero')
    if (heroAssets.length !== 1) throw new Error(`Manifest entry ${entry.slug} must have exactly one hero asset.`)
    for (const asset of entry.assets) {
      if (!asset.filename || filenames.has(asset.filename) || !sha256Pattern.test(asset.originalSha256) || !asset.alt || !asset.originalName) {
        throw new Error(`Missing or duplicate asset metadata for ${entry.slug}: ${asset.filename || '(empty)'}`)
      }
      filenames.add(asset.filename)
    }
    manifestBySlug.set(entry.slug, entry)
  }
  for (const slug of productSlugs) if (!manifestBySlug.has(slug)) throw new Error(`No manifest entry exists for ${slug}.`)
  for (const slug of manifestBySlug.keys()) if (!productSlugs.has(slug)) throw new Error(`Manifest has no reference content for ${slug}.`)
  return manifestBySlug
}

function sourceHash(product: ReferenceProduct, entry: ManifestProduct) {
  return digest(JSON.stringify({
    docSha256: entry.docSha256.toLowerCase(),
    text: { excerpt: product.excerpt, sections: product.sections, specifications: product.specifications, applications: product.applications },
    images: entry.assets.map(({ filename, role, alt, originalSha256 }) => ({
      filename, role, alt, originalSha256: originalSha256.toLowerCase(),
    })),
  }))
}

function productData(product: ReferenceProduct, heroID: number, galleryIDs: number[], existingMeta: Product['meta']) {
  const data = {
    excerpt: product.excerpt,
    content: contentFor(product),
    specifications: product.specifications,
    applications: product.applications,
    heroImage: heroID,
    gallery: galleryIDs.map((image) => ({ image })),
    meta: { ...existingMeta, description: product.excerpt },
  }
  return data satisfies Partial<Product>
}

function safeAssetPath(filename: string) {
  const resolved = path.resolve(referencesDirectory, filename)
  if (!resolved.startsWith(`${referencesDirectory}${path.sep}`)) throw new Error(`Asset path escapes reference directory: ${filename}`)
  return resolved
}

function mediaFilename(slug: string, asset: ReferenceAsset) {
  const extension = path.extname(asset.filename).toLowerCase()
  if (!mimeTypes[extension]) throw new Error(`Unsupported image format for ${asset.filename}.`)
  return `${slug}-${asset.originalSha256.slice(0, 16).toLowerCase()}${extension}`
}

async function findOrUploadMedia(payload: Payload, slug: string, asset: ReferenceAsset) {
  const filename = mediaFilename(slug, asset)
  const existing = await payload.find({
    collection: 'media', locale, depth: 0, limit: 2, overrideAccess: true,
    where: { filename: { equals: filename } },
  })
  if (existing.totalDocs > 1) throw new Error(`Multiple media records use importer filename ${filename}.`)
  const data = {
    alt: asset.alt,
    caption: {
      root: {
        type: 'root' as const, version: 1, direction: 'rtl' as const, format: '' as const, indent: 0,
        children: [lexicalParagraph('تصویر مرجع ارائه‌شده توسط چرخابان.')],
      },
    },
  }
  if (existing.docs[0]) {
    const media = await payload.update({
      collection: 'media', id: existing.docs[0].id, locale, overrideAccess: true,
      context, data,
    })
    return media.id
  }
  const filePath = safeAssetPath(asset.filename)
  const file = await readFile(filePath)
  return (await payload.create({
    collection: 'media', locale, overrideAccess: true, context, data,
    file: { data: file, name: filename, mimetype: mimeTypes[path.extname(filename).toLowerCase()], size: file.byteLength },
  })).id
}

async function readState(): Promise<ImportState> {
  try {
    return await loadJSON<ImportState>(statePath)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return {}
    throw error
  }
}

async function writeState(state: ImportState) {
  const temporaryPath = `${statePath}.${randomUUID()}.tmp`
  await writeFile(temporaryPath, `${JSON.stringify(state, null, 2)}\n`, { flag: 'wx' })
  await rename(temporaryPath, statePath)
}

/** Imports the ten reference-backed products into the existing Persian product records. */
export async function importReceivedReferences(payload: Payload) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Reference import is disabled in production; restore an initial database snapshot or use the CMS editorial workflow.')
  }

  const { products, manifest } = await referenceRecords()
  const manifestBySlug = validateSource(products, manifest)
  const state = await readState()
  const existingProducts = new Map<string, Product>()
  const pending: { product: ReferenceProduct; entry: ManifestProduct; document: Product; sourceHash: string }[] = []

  for (const product of products) {
    const results = await payload.find({
      collection: 'products', locale, draft: true, depth: 0, limit: 2, overrideAccess: true,
      where: { slug: { equals: product.slug } },
    })
    if (results.totalDocs !== 1) throw new Error(`Expected one existing product for ${product.slug}; found ${results.totalDocs}.`)
    const document = results.docs[0]
    if (document._status !== 'published') throw new Error(`Product ${product.slug} must already be published.`)
    existingProducts.set(product.slug, document)

    const entry = manifestBySlug.get(product.slug)!
    for (const asset of entry.assets) await readFile(safeAssetPath(asset.filename))
    const nextHash = sourceHash(product, entry)
    const previous = state[product.slug]
    if (previous && document.updatedAt !== previous.updatedAt) {
      throw new Error(`Product ${product.slug} changed in the CMS after the previous reference import; resolve the editorial conflict before importing.`)
    }
    if (previous && previous.sourceHash === nextHash && document.updatedAt === previous.updatedAt) continue
    pending.push({ product, entry, document, sourceHash: nextHash })
  }

  if (pending.length === 0) return { imported: 0, skipped: products.length }

  await mkdir(backupDirectory, { recursive: true })
  const timestamp = new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-')
  const backupPath = path.join(backupDirectory, `products-before-reference-import-${timestamp}-${randomUUID().slice(0, 8)}.json`)
  await writeFile(backupPath, `${JSON.stringify([...existingProducts.values()], null, 2)}\n`, { flag: 'wx' })

  let imported = 0
  for (const { product, entry, document, sourceHash: currentHash } of pending) {
    const assetIDs = new Map<string, number>()
    for (const asset of entry.assets) {
      assetIDs.set(asset.filename, await findOrUploadMedia(payload, product.slug, asset))
    }
    const hero = entry.assets.find(({ role }) => role === 'hero')!
    const galleryIDs = entry.assets.filter(({ role }) => role !== 'hero').map(({ filename }) => assetIDs.get(filename)!)
    const updated = await payload.update({
      collection: 'products', id: document.id, locale, overrideAccess: true, context,
      data: productData(product, assetIDs.get(hero.filename)!, galleryIDs, document.meta),
    })
    state[product.slug] = { updatedAt: updated.updatedAt, sourceHash: currentHash }
    await writeState(state)
    imported += 1
  }

  return { imported, skipped: products.length - imported, backupPath }
}
