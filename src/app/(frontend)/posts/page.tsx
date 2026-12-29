import { getDictionary } from '@/lib/i18n'
import { getPostsIndex } from '@/lib/queries/content'
import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import React from 'react'
import PageClient from './page.client'
import { Breadcrumbs, Heading } from '@/components/site/Glass'
import { generateMeta } from '@/utilities/generateMeta'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function Page() {
  const posts = await getPostsIndex()

  return (
    <div className="site-wrap site-page">
      <PageClient />
      <Breadcrumbs trail={[{ title: getDictionary('fa').articles }]} />
      <Heading title={getDictionary('fa').articles} />

      <div className="container mb-8">
        <PageRange
          collection="posts"
          currentPage={posts.page}
          limit={12}
          totalDocs={posts.totalDocs}
        />
      </div>

      {posts.docs.length ? <CollectionArchive posts={posts.docs} />
        : <p className="site-empty site-glass">{getDictionary('fa').articlesEmpty}</p>}

      <div className="container">
        {posts.totalPages > 1 && posts.page && (
          <Pagination page={posts.page} totalPages={posts.totalPages} />
        )}
      </div>
    </div>
  )
}

export function generateMetadata(): Promise<Metadata> {
  const dictionary = getDictionary('fa')
  return generateMeta({ doc: { title: dictionary.articlesTitle, excerpt: dictionary.articlesDescription }, path: '/posts' })
}
