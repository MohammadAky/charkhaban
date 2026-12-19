import { getPageBySlug } from '@/lib/queries/content'
import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import type { RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Breadcrumbs, Heading } from '@/components/site/Glass'
import { permanentRedirect } from 'next/navigation'

export { getPageStaticParams as generateStaticParams } from '@/lib/queries/content'

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = 'home' } = await paramsPromise
  if (slug === 'home') permanentRedirect('/')
  const url = '/' + slug
  const page: RequiredDataFromCollectionSlug<'pages'> | null = await getPageBySlug({ slug })

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page
  const heroNodes = hero.richText?.root.children || []
  const hasTitle = heroNodes.some((node) => node.type === 'heading' && node.tag === 'h1')
  const firstLine = heroNodes[0]
  const repeatsTitle = heroNodes.length === 1 && firstLine?.type === 'paragraph' &&
    Array.isArray(firstLine.children) && firstLine.children.length === 1 &&
    firstLine.children[0]?.text === page.title

  return (
    <article className="site-wrap site-page">
      <PageClient />
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <Breadcrumbs trail={[{ title: page.title }]} />
      {!hasTitle && <Heading title={page.title} />}
      {!(hero.type === 'lowImpact' && repeatsTitle) && <RenderHero {...hero} />}
      <RenderBlocks blocks={layout} />
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = 'home' } = await paramsPromise
  const page = await getPageBySlug({ slug })

  return generateMeta({ doc: page })
}
