import { getPostBySlug } from '@/lib/queries/content'
import type { Metadata } from 'next'

import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { draftMode } from 'next/headers'
import React from 'react'
import RichText from '@/components/RichText'

import type { Post } from '@/payload-types'

import { PostHero } from '@/heros/PostHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Breadcrumbs, StructuredData } from '@/components/site/Glass'
import { copy, mediaDocument } from '@/lib/site'
import { getServerSideURL } from '@/utilities/getURL'

export { getPostStaticParams as generateStaticParams } from '@/lib/queries/content'

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Post({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  const url = '/posts/' + encodeURIComponent(slug)
  const post = await getPostBySlug({ slug })

  if (!post) return <PayloadRedirects url={url} />
  const image = mediaDocument(post.heroImage)?.url
  const authors = post.populatedAuthors?.filter(({ name }) => name).map(({ name }) => ({ '@type': 'Person', name }))

  return (
    <article className="site-wrap site-page">
      <PageClient />

      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}
      {!draft && !post.meta?.noIndex && (
        <StructuredData data={{
          '@type': 'Article',
          headline: post.title,
          inLanguage: 'fa-IR',
          mainEntityOfPage: post.meta?.canonical || new URL(url, getServerSideURL()).href,
          publisher: { '@id': new URL('/#organization', getServerSideURL()).href },
          datePublished: post.publishedAt || post.createdAt,
          dateModified: post.updatedAt,
          ...(image ? { image: new URL(image, getServerSideURL()).href } : {}),
          ...(authors?.length ? { author: authors } : {}),
          ...(post.meta?.description ? { description: post.meta.description } : {}),
        }} />
      )}

      <Breadcrumbs trail={[{ title: copy.articles, href: '/posts' }, { title: post.title }]} />
      <PostHero post={post} />

      <div className="flex flex-col items-center gap-4 pt-8">
        <div className="container">
          <RichText className="max-w-[48rem] mx-auto" data={post.content} enableGutter={false} />
          {post.relatedPosts && post.relatedPosts.length > 0 && (
            <RelatedPosts
              className="mt-12 max-w-[52rem] lg:grid lg:grid-cols-subgrid col-start-1 col-span-3 grid-rows-[2fr]"
              docs={post.relatedPosts.filter((post) => typeof post === 'object')}
            />
          )}
        </div>
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const post = await getPostBySlug({ slug })

  return generateMeta({ doc: post, collection: 'posts' })
}
