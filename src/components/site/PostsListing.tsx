import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import type { ComponentProps } from 'react'
import { getDictionary } from '@/lib/i18n'
import type { SiteSetting } from '@/payload-types'
import { ArticleCard } from './Cards'
import { EmptyState, PageIntro } from './Primitives'

const labels = getDictionary('fa')
const formatter = new Intl.NumberFormat('fa-IR')

export function PostsListing({ posts, page = 1, totalPages, settings }: {
  posts: ComponentProps<typeof ArticleCard>['post'][]
  page?: number
  totalPages: number
  settings: SiteSetting
}) {
  const pageHref = (number: number) => number <= 1 ? '/posts' : `/posts/page/${number}`
  const trail = [{ name: labels.articles, path: '/posts' }]
  if (page > 1) trail.push({ name: `${labels.pageNumber} ${formatter.format(page)}`, path: pageHref(page) })
  return <>
    <PageIntro title={labels.articles} description={labels.articlesDescription} trail={trail} settings={settings} />
    <section className="site-container site-section">
      {posts.length > 0
        ? <div className="site-grid site-grid--three">{posts.map((post) => <ArticleCard key={post.id} post={post} />)}</div>
        : <EmptyState description={labels.articlesEmpty} />}
      {totalPages > 1 && <nav className="site-pagination" aria-label={labels.pagination}>
        {page > 1 && <Link className="site-button site-button--secondary" href={pageHref(page - 1)}><ArrowRight size={17} aria-hidden />{labels.previousPage}</Link>}
        <span aria-current="page">{labels.pageNumber} {formatter.format(page)}</span>
        {page < totalPages && <Link className="site-button site-button--secondary" href={pageHref(page + 1)}>{labels.nextPage}<ArrowLeft size={17} aria-hidden /></Link>}
      </nav>}
    </section>
  </>
}
