import type { MetadataRoute } from 'next'
import { getServerSideURL } from '@/utilities/getURL'

export default function robots(): MetadataRoute.Robots {
  const origin = getServerSideURL()
  return {
    rules: { userAgent: '*', allow: '/api/media/file/', disallow: ['/admin', '/api/', '/next/', '/search'] },
    sitemap: ['pages-sitemap.xml', 'posts-sitemap.xml', 'catalog-sitemap.xml'].map(
      (path) => new URL(path, origin).href,
    ),
  }
}
