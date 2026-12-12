import { getServerSideSitemap } from 'next-sitemap'
import { getPagesSitemap } from '@/lib/queries/pagesSitemap'

export async function GET() {
  return getServerSideSitemap(await getPagesSitemap())
}
