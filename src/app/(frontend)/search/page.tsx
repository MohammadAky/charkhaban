import { Search } from 'lucide-react'
import { ArticleCard } from '@/components/site/Cards'
import { EmptyState, PageIntro } from '@/components/site/Primitives'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getSiteSettings } from '@/lib/queries/catalog'
import { searchPosts } from '@/lib/queries/content'

const labels = getDictionary('fa')
type Props = { searchParams: Promise<{ q?: string | string[] }> }

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams
  const query = typeof q === 'string' ? q.trim().slice(0, 100) : ''
  const [results, settings] = await Promise.all([query ? searchPosts(query) : undefined, getSiteSettings()])
  const posts = results?.docs.flatMap(({ id, slug, title, meta }) => title && slug ? [{ id, slug, title, meta }] : []) ?? []
  return <>
    <PageIntro title={labels.search} trail={[{ name: labels.search, path: '/search' }]} settings={settings} />
    <section className="site-container site-section">
      <form className="site-search-form" action="/search">
        <label>{labels.searchQuery}<input name="q" type="search" defaultValue={query} required maxLength={100} /></label>
        <button className="site-button site-button--primary"><Search size={18} aria-hidden />{labels.searchSubmit}</button>
      </form>
      {query && (posts.length > 0
        ? <div className="site-grid site-grid--three">{posts.map((post) => <ArticleCard key={post.id} post={post} />)}</div>
        : <EmptyState description={labels.searchEmpty} />)}
    </section>
  </>
}

export async function generateMetadata() {
  return pageMetadata({ title: labels.search, description: labels.articlesDescription, path: '/search', settings: await getSiteSettings(), noIndex: true })
}
