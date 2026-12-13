import { PostsListing } from '@/components/site/PostsListing'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getSiteSettings } from '@/lib/queries/catalog'
import { getPostsIndex } from '@/lib/queries/content'

const labels = getDictionary('fa')

export default async function PostsPage() {
  const [posts, settings] = await Promise.all([getPostsIndex(), getSiteSettings()])
  return <PostsListing posts={posts.docs} totalPages={posts.totalPages} settings={settings} />
}

export async function generateMetadata() {
  return pageMetadata({ title: labels.articles, description: labels.articlesDescription, path: '/posts', settings: await getSiteSettings() })
}
