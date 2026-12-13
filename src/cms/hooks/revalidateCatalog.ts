import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

type RouteDocument = {
  slug?: string | null
  category?: number | { id: number; slug?: string | null } | null
}

async function categorySlug(category: RouteDocument['category'], req: PayloadRequest) {
  if (!category) return null
  if (typeof category === 'object' && category.slug) return category.slug
  const record = await req.payload.findByID({
    collection: 'product-categories',
    id: typeof category === 'object' ? category.id : category,
    depth: 0,
    select: { slug: true },
    disableErrors: true,
    req,
  })
  return record?.slug ?? null
}

export function catalogRevalidation(kind: 'products' | 'product-categories' | 'projects' | 'customers') {
  const invalidate = async (docs: RouteDocument[], req: PayloadRequest) => {
    const paths = new Set(['/', '/catalog-sitemap.xml', '/sitemap.xml'])
    if (kind === 'products') {
      paths.add('/products')
      for (const doc of docs) {
        const category = await categorySlug(doc.category, req)
        if (!category) continue
        paths.add(`/products/${category}`)
        if (doc.slug) paths.add(`/products/${category}/${doc.slug}`)
      }
    } else if (kind === 'product-categories') {
      paths.add('/products')
      for (const { slug } of docs) {
        if (slug) paths.add(`/products/${slug}`)
      }
      revalidatePath('/(frontend)/products/[category]/[slug]', 'page')
    } else if (kind === 'projects') {
      paths.add('/projects')
      for (const { slug } of docs) {
        if (slug) paths.add(`/projects/${slug}`)
      }
    } else {
      paths.add('/projects')
      revalidatePath('/(frontend)/projects/[slug]', 'page')
    }
    for (const path of paths) revalidatePath(path)
    revalidateTag('catalog', { expire: 0 })
    revalidateTag('catalog-sitemap', { expire: 0 })
  }
  const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
    if (req.context.disableRevalidate) return doc
    const published = [previousDoc, doc].filter((record) => record?._status === 'published')
    if (published.length) await invalidate(published, req)
    return doc
  }
  const afterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
    if (!req.context.disableRevalidate) await invalidate([doc], req)
    return doc
  }
  return { afterChange, afterDelete }
}
