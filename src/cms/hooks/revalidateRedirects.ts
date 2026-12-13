import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidateTag } from 'next/cache'

const invalidateRedirects = (req: Parameters<CollectionAfterChangeHook>[0]['req']) => {
  if (req.context.disableRevalidate) return

  req.payload.logger.info('Revalidating redirects')
  revalidateTag('redirects', { expire: 0 })
}

export const revalidateRedirects: CollectionAfterChangeHook = ({ doc, req }) => {
  invalidateRedirects(req)

  return doc
}

export const revalidateRedirectDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  invalidateRedirects(req)

  return doc
}
