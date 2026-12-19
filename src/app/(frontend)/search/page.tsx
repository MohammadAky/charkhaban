import type { Metadata } from 'next'
import { CollectionArchive } from '@/components/CollectionArchive'
import { Breadcrumbs, Heading } from '@/components/site/Glass'
import type { CardPostData } from '@/components/Card'
import { searchPosts } from '@/lib/queries/content'
import { copy } from '@/lib/site'

type Args = { searchParams: Promise<{ q?: string | string[] }> }

export default async function SearchPage({ searchParams }: Args) {
  const { q } = await searchParams
  const query = typeof q === 'string' ? q.trim().slice(0, 100) : ''
  const posts = query ? await searchPosts(query) : null

  return (
    <div className="site-wrap site-page">
      <Breadcrumbs trail={[{ title: copy.search }]} />
      <Heading title={copy.search} />
      <form action="/search" className="site-search-form">
        <label className="sr-only" htmlFor="search-query">
          {copy.search}
        </label>
        <input
          id="search-query"
          className="site-glass"
          type="search"
          name="q"
          maxLength={100}
          defaultValue={query}
          placeholder={copy.searchPlaceholder}
          required
        />
        <button className="site-action site-action-primary" type="submit">
          {copy.search}
        </button>
      </form>
      {posts &&
        (posts.totalDocs ? (
          <CollectionArchive posts={posts.docs as CardPostData[]} />
        ) : (
          <p className="site-empty site-glass">{copy.searchEmpty}</p>
        ))}
    </div>
  )
}

export const metadata: Metadata = {
  title: `${copy.search} | ${copy.brandName}`,
  description: copy.searchPlaceholder,
  robots: { index: false, follow: true },
}
