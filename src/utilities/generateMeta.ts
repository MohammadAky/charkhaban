import { draftMode } from 'next/headers'
import type { Metadata } from 'next'
import type { Media, Config } from '../payload-types'
import { getDictionary } from '@/lib/i18n'
import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  if (!image || typeof image !== 'object') return undefined
  const url = image.sizes?.og?.url || image.url
  return url ? new URL(url, getServerSideURL()).toString() : undefined
}

type MetaDocument = {
  title?: string | null
  slug?: string | null
  excerpt?: string | null
  meta?: { title?: string | null; description?: string | null; image?: Media | number | null; canonical?: string | null; noIndex?: boolean | null } | null
}

export const generateMeta = async ({ doc, collection = 'pages', path: routePath }: {
  doc: MetaDocument | null
  collection?: 'pages' | 'posts'
  path?: string
}): Promise<Metadata> => {
  const { isEnabled: preview } = await draftMode()
  const dictionary = getDictionary('fa')
  const documentTitle = doc?.meta?.title || doc?.title
  const title = documentTitle && !documentTitle.includes(dictionary.brandName)
    ? `${documentTitle} | ${dictionary.brandName}` : documentTitle || dictionary.brandName
  const description = doc?.meta?.description || doc?.excerpt || dictionary.siteDescription
  const image = getImageURL(doc?.meta?.image)
  const slug = doc?.slug
  const path = !slug || (slug === 'home' && collection === 'pages')
    ? '/'
    : `${collection === 'posts' ? '/posts' : ''}/${encodeURIComponent(slug)}`
  const customCanonical = doc?.meta?.canonical
  const canonical = customCanonical && /^https?:\/\//i.test(customCanonical) && URL.canParse(customCanonical)
    ? customCanonical
    : new URL(routePath || path, getServerSideURL()).toString()
  return {
    title,
    description,
    alternates: { canonical },
    ...((preview || doc?.meta?.noIndex) ? { robots: { index: false, follow: true } } : {}),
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
