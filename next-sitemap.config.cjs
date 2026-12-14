const SITE_URL =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  'https://charkhab.com'

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  exclude: ['/robots.txt', '/catalog-sitemap.xml', '/posts-sitemap.xml', '/pages-sitemap.xml', '/*', '/posts/*'],
}
