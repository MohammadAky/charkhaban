import { getDictionary } from '@/lib/i18n'
import { getPostsPage } from '@/lib/queries/content'
import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import React from 'react'
import PageClient from './page.client'
import { notFound } from 'next/navigation'
import { Breadcrumbs, Heading } from '@/components/site/Glass'
import { generateMeta } from '@/utilities/generateMeta'

export const revalidate = 600

type Args = {
  params: Promise<{
    pageNumber: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { pageNumber } = await paramsPromise
  const sanitizedPageNumber = Number(pageNumber)
  if (!Number.isInteger(sanitizedPageNumber) || sanitizedPageNumber < 1) notFound()
  const posts = await getPostsPage(sanitizedPageNumber)
  if (sanitizedPageNumber > Math.max(1, posts.totalPages)) notFound()

  return (
    <div className="site-wrap site-page">
      <PageClient />
      <Breadcrumbs trail={[{ title: getDictionary('fa').articles, href: '/posts' }, { title: new Intl.NumberFormat('fa').format(sanitizedPageNumber) }]} />
      <Heading title={getDictionary('fa').articles} />

      <div className="container mb-8">
        <PageRange
          collection="posts"
          currentPage={posts.page}
          limit={12}
          totalDocs={posts.totalDocs}
        />
      </div>

      <CollectionArchive posts={posts.docs} />

      <div className="container">
        {posts?.page && posts?.totalPages > 1 && (
          <Pagination page={posts.page} totalPages={posts.totalPages} />
        )}
      </div>
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { pageNumber } = await paramsPromise
  const dictionary = getDictionary('fa')
  const page = Number(pageNumber)
  const title = page === 1 ? dictionary.articlesTitle : `${dictionary.articlesTitle} · ${new Intl.NumberFormat('fa').format(page)}`
  return generateMeta({ doc: { title, excerpt: dictionary.articlesDescription }, path: page === 1 ? '/posts' : `/posts/page/${page}` })
}

export { getPostsPaginationParams as generateStaticParams } from '@/lib/queries/content'
