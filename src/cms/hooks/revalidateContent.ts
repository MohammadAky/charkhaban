import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

export function contentRevalidation(kind: 'pages' | 'posts'): {
  afterChange: CollectionAfterChangeHook
  afterDelete: CollectionAfterDeleteHook
} {
  const invalidate = (slug: string) => {
    revalidatePath(kind === 'pages' ? (slug === 'home' ? '/' : `/${slug}`) : `/posts/${slug}`)
    revalidatePath(kind === 'pages' ? '/' : '/posts')
    revalidateTag(`${kind}-sitemap`, 'max')
    revalidateTag(kind, 'max')
  }
  return {
    afterChange: ({ doc, previousDoc, req }) => {
      if (!req.context.disableRevalidate) {
        if (previousDoc?._status === 'published') invalidate(previousDoc.slug)
        if (doc._status === 'published') invalidate(doc.slug)
      }
      return doc
    },
    afterDelete: ({ doc, req }) => {
      if (!req.context.disableRevalidate) invalidate(doc.slug)
      return doc
    },
  }
}
