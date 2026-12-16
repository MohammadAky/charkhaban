import { getServerSideSitemap } from 'next-sitemap'
import { getProductCategories, getProducts, getProjects } from '@/lib/queries/catalog'
import { categoryPath, productPath, projectPath } from '@/lib/site'
import { getServerSideURL } from '@/utilities/getURL'

export const dynamic = 'force-dynamic'

export async function GET() {
  const [categories, products, projects] = await Promise.all([
    getProductCategories(),
    getProducts(),
    getProjects(),
  ])
  const origin = getServerSideURL()
  const records = [
    ...categories.map((document) => ({
      document,
      path: document.slug && categoryPath(document.slug),
    })),
    ...products.map((document) => ({ document, path: productPath(document) })),
    ...projects.map((document) => ({
      document,
      path: document.slug && projectPath(document.slug),
    })),
  ]
  const results = records.flatMap(({ document, path }) => {
    if (!path || document.meta?.noIndex) return []
    const loc = new URL(path, origin).href
    if (document.meta?.canonical && document.meta.canonical !== loc) return []
    return [{ loc, lastmod: document.updatedAt }]
  })
  return getServerSideSitemap([
    { loc: new URL('/products', origin).href },
    { loc: new URL('/projects', origin).href },
    { loc: new URL('/contact', origin).href },
    ...results,
  ])
}
