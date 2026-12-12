import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

type RouteDocument = { slug?: string | null; category?: number | { id: number; slug?: string | null } | null }

async function categorySlug(category: RouteDocument['category'], req: PayloadRequest) {
  if (!category) return null
  if (typeof category === 'object' && category.slug) return category.slug
  const record = await req.payload.findByID({ collection: 'product-categories', id: typeof category === 'object' ? category.id : category, depth: 0, req })
  return record.slug
}

export function catalogRevalidation(kind: 'products' | 'product-categories' | 'projects' | 'customers') {
  const invalidate = async (doc: RouteDocument, req: PayloadRequest) => {
    revalidatePath('/')
    revalidateTag('catalog', 'max')
    revalidateTag('catalog-sitemap', 'max')
    if (kind === 'products') {
      revalidatePath('/products')
      const category = await categorySlug(doc.category, req)
      if (category) {
        revalidatePath(`/products/${category}`)
        if (doc.slug) revalidatePath(`/products/${category}/${doc.slug}`)
      }
    } else if (kind === 'product-categories') {
      revalidatePath('/products', 'layout')
      if (doc.slug) revalidatePath(`/products/${doc.slug}`)
    } else if (kind === 'projects') {
      revalidatePath('/projects')
      if (doc.slug) revalidatePath(`/projects/${doc.slug}`)
    }
  }
  const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
    if (!req.context.disableRevalidate) {
      if (previousDoc?._status === 'published') await invalidate(previousDoc, req)
      if (doc._status === 'published') await invalidate(doc, req)
    }
    return doc
  }
  const afterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
    if (!req.context.disableRevalidate) await invalidate(doc, req)
    return doc
  }
  return { afterChange, afterDelete }
}
