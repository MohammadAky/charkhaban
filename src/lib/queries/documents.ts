import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

type Collection = Extract<keyof Config['collections'], 'pages' | 'posts'>

async function getDocument(collection: Collection, id: string | number, depth = 0) {
  const payload = await getPayload({ config: configPromise })

  const page = await payload.find({
    collection,
    depth,
    locale: 'fa',
    overrideAccess: false,
    draft: false,
    where: {
      _status: { equals: 'published' },
      id: {
        equals: id,
      },
    },
  })

  return page.docs[0]
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug
 */
export const getCachedDocument = (collection: Collection, id: string | number) =>
  unstable_cache(async () => getDocument(collection, id), [collection, String(id)], {
    tags: [`${collection}_${id}`],
  })
