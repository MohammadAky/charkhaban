import type { Metadata } from 'next'
import type { Media, Page, Post, Config } from '../payload-types'
import { getDictionary } from '@/lib/i18n'
import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  if (!image || typeof image !== 'object') return undefined
  const url = image.sizes?.og?.url || image.url
  return url ? new URL(url, getServerSideURL()).toString() : undefined
}

export const generateMeta = async ({ doc, collection = 'pages' }: {
  doc: Partial<Page> | Partial<Post> | null
  collection?: 'pages' | 'posts'
}): Promise<Metadata> => {
  const dictionary = getDictionary('fa')
  const documentTitle = doc?.meta?.title || doc?.title
  const title = documentTitle ? `${documentTitle} | ${dictionary.brandName}` : dictionary.brandName
  const description = doc?.meta?.description || dictionary.siteDescription
  const image = getImageURL(doc?.meta?.image)
  const slug = doc?.slug
  const path = !slug || (slug === 'home' && collection === 'pages')
    ? '/'
    : `${collection === 'posts' ? '/posts' : ''}/${encodeURIComponent(slug)}`
  const canonical = new URL(path, getServerSideURL()).toString()
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: mergeOpenGraph({
      title,
      description,
      url: canonical,
      type: collection === 'posts' ? 'article' : 'website',
      ...(image ? { images: [{ url: image }] } : {}),
    }),
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  }
}
