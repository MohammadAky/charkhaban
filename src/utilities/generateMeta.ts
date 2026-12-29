import { draftMode } from 'next/headers'
import type { Metadata } from 'next'
import type { Page, Post, SiteSetting } from '@/payload-types'
import { pageMetadata } from '@/components/site/seo'
import { getCachedGlobal } from '@/lib/queries/globals'
import { copy } from '@/lib/site'

type MetaDocument = Pick<Partial<Page>, 'title' | 'slug' | 'meta' | 'hero'> & {
  excerpt?: string | null
  heroImage?: Post['heroImage']
  content?: Post['content'] | null
}

function firstParagraph(doc: MetaDocument) {
  const nodes = doc.content?.root.children ?? doc.hero?.richText?.root.children
  const paragraph = nodes?.find((node) => node.type === 'paragraph')
  if (!Array.isArray(paragraph?.children)) return ''
  const text = paragraph.children.map((child) => typeof child.text === 'string' ? child.text : '').join('').trim()
  return text.length > 160 ? text.slice(0, 157).replace(/\s+\S*$/, '') + '…' : text
}

export const generateMeta = async ({ doc, collection = 'pages', path: routePath, settings }: {
  doc: MetaDocument | null
  collection?: 'pages' | 'posts'
  path?: string
  settings?: SiteSetting
}): Promise<Metadata> => {
  const [preview, site] = await Promise.all([draftMode(), settings ?? getCachedGlobal('site-settings', 1)()])
  const slug = doc?.slug
  const path = !slug || (slug === 'home' && collection === 'pages')
    ? '/'
    : `${collection === 'posts' ? '/posts' : ''}/${encodeURIComponent(slug)}`
  return pageMetadata({
    title: doc?.title || copy.brandName,
    description: doc?.excerpt?.trim() || (doc && firstParagraph(doc)) || doc?.title || copy.siteDescription,
    path: routePath || path,
    settings: site,
    meta: doc?.meta,
    image: doc?.heroImage ?? doc?.hero?.media,
    article: collection === 'posts',
    noIndex: preview.isEnabled || !doc,
  })
}
