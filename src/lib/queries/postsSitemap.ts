import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getCachedGlobal } from './globals'
import { createSitemapEntry, encodedSlugPath, normalizeSiteOrigin } from './sitemap'
import { getServerSideURL } from '@/utilities/getURL'

export const getPostsSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const settings = await getCachedGlobal('site-settings', 1)()
    const origin = normalizeSiteOrigin(settings.canonicalOrigin, getServerSideURL())

    const results = await payload.find({
      collection: 'posts',
      overrideAccess: false,
      draft: false,
      depth: 0,
      locale: 'fa',
      limit: 1000,
      pagination: false,
      where: {
        _status: {
          equals: 'published',
        },
      },
      select: {
        slug: true,
        updatedAt: true,
        meta: { canonical: true, noIndex: true },
      },
    })

    const sitemap = results.docs.flatMap((post) => {
      if (!post.slug) return []
      const path = encodedSlugPath('/posts', post.slug)
      const entry = createSitemapEntry(origin, path, post)
      return entry ? [entry] : []
    })

    return sitemap
  },
  ['posts-sitemap'],
  {
    tags: ['posts-sitemap', 'global_site-settings'],
  },
)
