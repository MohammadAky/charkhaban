const configuredURL =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  'https://charkhaban.com'

const origin = new URL(configuredURL.includes('://') ? configuredURL : `https://${configuredURL}`)
if (!['http:', 'https:'].includes(origin.protocol)) throw new Error('Sitemap origin must use HTTP or HTTPS')
const SITE_URL = origin.origin

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: false,
  exclude: ['/posts-sitemap.xml', '/pages-sitemap.xml', '/catalog-sitemap.xml', '/*', '/posts/*'],
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        disallow: ['/admin', '/admin/*', '/api/*', '/next/*', '/search'],
      },
    ],
    additionalSitemaps: [`${SITE_URL}/pages-sitemap.xml`, `${SITE_URL}/posts-sitemap.xml`, `${SITE_URL}/catalog-sitemap.xml`],
  },
}
