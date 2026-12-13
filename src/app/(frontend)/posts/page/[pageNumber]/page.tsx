import { notFound, permanentRedirect } from 'next/navigation'
import { PostsListing } from '@/components/site/PostsListing'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getSiteSettings } from '@/lib/queries/catalog'
import { getPostsPage, getPostsPaginationParams } from '@/lib/queries/content'

type Props = { params: Promise<{ pageNumber: string }> }
const labels = getDictionary('fa')
const formatter = new Intl.NumberFormat('fa-IR')

export async function generateStaticParams() {
  return (await getPostsPaginationParams()).filter(({ pageNumber }) => pageNumber !== '1')
}

function parsePage(pageNumber: string) {
  const value = Number(pageNumber)
  if (!Number.isSafeInteger(value) || value < 1 || String(value) !== pageNumber) notFound()
  return value
}

export default async function PaginatedPostsPage({ params }: Props) {
  const page = parsePage((await params).pageNumber)
  if (page === 1) permanentRedirect('/posts')
  const [posts, settings] = await Promise.all([getPostsPage(page), getSiteSettings()])
  if (page > posts.totalPages) notFound()
  return <PostsListing posts={posts.docs} page={page} totalPages={posts.totalPages} settings={settings} />
}

export async function generateMetadata({ params }: Props) {
  const page = parsePage((await params).pageNumber)
  return pageMetadata({
    title: `${labels.articles} · ${labels.pageNumber} ${formatter.format(page)}`,
    description: labels.articlesDescription,
    path: page === 1 ? '/posts' : `/posts/page/${page}`,
    settings: await getSiteSettings(),
  })
}
