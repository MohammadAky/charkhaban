import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

export function contentRevalidation(kind: 'pages' | 'posts'): {
  afterChange: CollectionAfterChangeHook
  afterDelete: CollectionAfterDeleteHook
} {
  const invalidate = (slug: string, id: string | number) => {
    revalidatePath(kind === 'pages' ? (slug === 'home' ? '/' : `/${slug}`) : `/posts/${slug}`)
    revalidatePath(kind === 'pages' ? '/' : '/posts')
    if (kind === 'posts') {
      revalidatePath('/')
      revalidatePath('/(frontend)/posts/page/[pageNumber]', 'page')
    }
    revalidateTag(`${kind}_${id}`, { expire: 0 })
    revalidateTag(`${kind}-sitemap`, { expire: 0 })
    revalidateTag(kind, { expire: 0 })
  }
  return {
    afterChange: ({ doc, previousDoc, req }) => {
      if (!req.context.disableRevalidate) {
        if (previousDoc?._status === 'published') invalidate(previousDoc.slug, previousDoc.id)
        if (doc._status === 'published') invalidate(doc.slug, doc.id)
      }
      return doc
    },
    afterDelete: ({ doc, req }) => {
      if (!req.context.disableRevalidate) invalidate(doc.slug, doc.id)
      return doc
    },
  }
}
