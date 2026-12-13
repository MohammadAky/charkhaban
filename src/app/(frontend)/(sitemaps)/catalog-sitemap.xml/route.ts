import { getServerSideSitemap } from 'next-sitemap'
import { getCatalogSitemap } from '@/lib/queries/catalog'

export async function GET() {
  return getServerSideSitemap(await getCatalogSitemap())
}
