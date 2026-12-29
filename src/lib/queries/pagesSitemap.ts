import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getCachedGlobal } from './globals'
import { createSitemapEntry, encodedSlugPath, normalizeSiteOrigin, type SitemapEntry } from './sitemap'
import { getServerSideURL } from '@/utilities/getURL'

export const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const settings = await getCachedGlobal('site-settings', 1)()
    const origin = normalizeSiteOrigin(settings.canonicalOrigin, getServerSideURL())

    const results = await payload.find({
      collection: 'pages',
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

    const defaultSitemap: SitemapEntry[] = ['/posts', '/privacy'].map((path) => ({ loc: new URL(path, origin).href }))

    const sitemap = results.docs.flatMap((page) => {
      if (!page.slug || ['contact', 'projects', 'products', 'privacy', 'posts', 'search', 'admin'].includes(page.slug)) return []
      const path = page.slug === 'home' ? '/' : encodedSlugPath('', page.slug)
      const entry = createSitemapEntry(origin, path, page)
      return entry ? [entry] : []
    })

    return [...defaultSitemap, ...sitemap]
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap', 'global_site-settings'],
  },
)
