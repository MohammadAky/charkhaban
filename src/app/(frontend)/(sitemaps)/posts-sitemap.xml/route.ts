import { getServerSideSitemap } from 'next-sitemap'
import { getPostsSitemap } from '@/lib/queries/postsSitemap'

export async function GET() {
  return getServerSideSitemap(await getPostsSitemap())
}
