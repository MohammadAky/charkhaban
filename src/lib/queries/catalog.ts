import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type { Product, ProductCategory } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'

import { previewContext } from './content'
import { getCachedGlobal } from './globals'

const publicRead = {
  draft: false,
  locale: 'fa',
  overrideAccess: false,
  pagination: false,
} as const

const catalogCache = { tags: ['catalog'] }
const published: Where = { _status: { equals: 'published' } }
type PreviewContext = Awaited<ReturnType<typeof previewContext>>

export const getProductCategories = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      ...publicRead,
      collection: 'product-categories',
      depth: 1,
      sort: ['order', 'id'],
      where: published,
    })
    return docs
  },
  ['product-categories'],
  catalogCache,
)

async function findCategory(slug: string, preview?: PreviewContext) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    ...publicRead,
    ...preview,
    collection: 'product-categories',
    depth: 1,
    limit: 1,
    where: { and: [{ slug: { equals: slug } }, ...(preview?.draft ? [] : [published])] },
  })
  return docs[0] ?? null
}

export const getCategoryBySlug = unstable_cache(
  (slug: string) => findCategory(slug),
  ['product-category'],
  catalogCache,
)

const getPublishedProducts = unstable_cache(
  async (category?: number | string, limit?: number) => {
    const categories = await getProductCategories()
    const categoryIDs = categories
      .filter(({ id, slug }) => category === undefined || String(category) === String(id) || category === slug)
      .map(({ id }) => id)
    if (!categoryIDs.length) return []

    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      ...publicRead,
      collection: 'products',
      depth: 1,
      limit,
      sort: ['title', 'id'],
      where: { and: [published, { category: { in: categoryIDs } }] },
    })
    return docs
  },
  ['products'],
  catalogCache,
)

export function getProducts({ category, limit }: { category?: number | string; limit?: number } = {}) {
  return getPublishedProducts(category, limit)
}

// Resolve explicit relations through the public catalog so hidden categories and
// unpublished documents never leak through a populated relationship.
export async function getRelatedProductsForProduct(product: Pick<Product, 'id' | 'category' | 'relatedProducts'>, limit = 3) {
  const products = await getProducts()
  const categoryID = typeof product.category === 'object' ? product.category?.id : product.category
  const visible = new Map(products.filter(item => item.id !== product.id).map(item => [item.id, item]))
  const selected = new Map<number, Product>()
  for (const relation of product.relatedProducts ?? []) {
    const candidate = visible.get(typeof relation === 'number' ? relation : relation.id)
    if (candidate) selected.set(candidate.id, candidate)
  }
  for (const candidate of products) {
    const candidateCategory = typeof candidate.category === 'object' ? candidate.category?.id : candidate.category
    if (candidate.id !== product.id && candidateCategory === categoryID) selected.set(candidate.id, candidate)
  }
  return [...selected.values()].slice(0, Math.max(0, limit))
}

async function findProduct(category: string, slug: string, preview?: PreviewContext) {
  const categoryDoc = preview?.draft
    ? await findCategory(category, preview)
    : await getCategoryBySlug(category)
  if (!categoryDoc) return null

  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    ...publicRead,
    ...preview,
    collection: 'products',
    depth: 2,
    limit: 1,
    where: {
      and: [
        { slug: { equals: slug } },
        { category: { equals: categoryDoc.id } },
        ...(preview?.draft ? [] : [published]),
      ],
    },
  })
  return docs[0] ?? null
}

const getPublishedProduct = unstable_cache(
  (category: string, slug: string) => findProduct(category, slug),
  ['product-by-slug'],
  catalogCache,
)

const getProduct = cache(async (category: string, slug: string) => {
  const preview = await previewContext()
  return preview.draft ? findProduct(category, slug, preview) : getPublishedProduct(category, slug)
})

export function getProductBySlug({ category, slug }: { category: string; slug: string }) {
  return getProduct(category, slug)
}

export async function getProductCategoryStaticParams() {
  const categories = await getProductCategories()
  return categories.map(({ slug }) => ({ category: slug }))
}

export async function getProductStaticParams() {
  const payload = await getPayload({ config })
  const categories = await getProductCategories()
  if (!categories.length) return []
  const categorySlugs = new Map(categories.map(({ id, slug }) => [id, slug]))
  const { docs } = await payload.find({
    ...publicRead,
    collection: 'products',
    depth: 0,
    select: { category: true, slug: true },
    where: { and: [published, { category: { in: [...categorySlugs.keys()] } }] },
  })
  return docs.flatMap(({ category, slug }) => {
    const categorySlug = categorySlugs.get(typeof category === 'number' ? category : category.id)
    return categorySlug ? [{ category: categorySlug, slug }] : []
  })
}

const getPublishedProjects = unstable_cache(
  async (limit?: number) => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      ...publicRead,
      collection: 'projects',
      depth: 1,
      limit,
      sort: ['-publishedAt', 'id'],
      where: published,
    })
    return docs
  },
  ['projects'],
  catalogCache,
)

export function getProjects({ limit }: { limit?: number } = {}) {
  return getPublishedProjects(limit)
}

async function findProject(slug: string, preview?: PreviewContext) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    ...publicRead,
    ...preview,
    collection: 'projects',
    depth: 2,
    limit: 1,
    where: { and: [{ slug: { equals: slug } }, ...(preview?.draft ? [] : [published])] },
  })
  return docs[0] ?? null
}

const getPublishedProject = unstable_cache(
  (slug: string) => findProject(slug),
  ['project-by-slug'],
  catalogCache,
)

export const getProjectBySlug = cache(async (slug: string) => {
  const preview = await previewContext()
  return preview.draft ? findProject(slug, preview) : getPublishedProject(slug)
})

export async function getProjectStaticParams() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    ...publicRead,
    collection: 'projects',
    depth: 0,
    select: { slug: true },
    where: published,
  })
  return docs.map(({ slug }) => ({ slug }))
}

export const getSiteSettings = getCachedGlobal('site-settings', 1)

type SitemapEntry = { loc: string; lastmod?: string }
type SitemapDocument = Pick<ProductCategory, 'meta' | 'updatedAt'>

function webURL(value: string, base?: string) {
  if (!URL.canParse(value, base)) return null
  const url = new URL(value, base)
  return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
}

export const getCatalogSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const select = { slug: true, updatedAt: true, meta: { canonical: true, noIndex: true } } as const
    const [settings, { docs: categories }, { docs: projects }] = await Promise.all([
      getSiteSettings(),
      payload.find({
        ...publicRead,
        collection: 'product-categories',
        depth: 0,
        select,
        where: published,
      }),
      payload.find({
        ...publicRead,
        collection: 'projects',
        depth: 0,
        select,
        where: published,
      }),
    ])
    const origin = (webURL(settings.canonicalOrigin ?? '') ?? new URL(getServerSideURL())).origin
    const entries = new Map<string, SitemapEntry>()

    function addEntry(path: string, doc?: SitemapDocument) {
      if (doc?.meta?.noIndex) return
      const loc = new URL(path, origin).href
      const canonical = doc?.meta?.canonical?.trim()
      if (canonical && (webURL(canonical, origin)?.href ?? loc) !== loc) return
      entries.set(loc, { loc, lastmod: doc?.updatedAt })
    }

    for (const path of ['/products', '/contact']) addEntry(path)
    if (projects.some(({ slug }) => slug)) addEntry('/projects')

    const categoryPaths = new Map<number, string>()
    for (const category of categories) {
      if (!category.slug) continue
      const path = `/products/${encodeURIComponent(category.slug)}`
      categoryPaths.set(category.id, path)
      addEntry(path, category)
    }

    if (categoryPaths.size) {
      const { docs: products } = await payload.find({
        ...publicRead,
        collection: 'products',
        depth: 0,
        select: { ...select, category: true },
        where: { and: [published, { category: { in: [...categoryPaths.keys()] } }] },
      })
      for (const product of products) {
        const categoryID = typeof product.category === 'number' ? product.category : product.category?.id
        const path = categoryID === undefined ? undefined : categoryPaths.get(categoryID)
        if (path && product.slug) addEntry(`${path}/${encodeURIComponent(product.slug)}`, product)
      }
    }

    for (const project of projects) {
      if (project.slug) addEntry(`/projects/${encodeURIComponent(project.slug)}`, project)
    }

    return [...entries.values()]
  },
  ['catalog-sitemap'],
  { tags: ['catalog-sitemap', 'global_site-settings'] },
)
