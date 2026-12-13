import type { CollectionAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'

export const revalidateRedirects: CollectionAfterChangeHook = ({ doc, req }) => {
  if (req.context.disableRevalidate) return doc

  req.payload.logger.info('Revalidating redirects')
  revalidateTag('redirects', 'max')

  return doc
}
