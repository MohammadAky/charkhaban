import type { Metadata } from 'next'
import type { Media, SiteSetting } from '@/payload-types'
import { getDictionary } from '@/lib/i18n'
import { getServerSideURL } from '@/utilities/getURL'

const dictionary = getDictionary('fa')

export function publicMedia(image?: Media | number | null): Media | undefined {
  return typeof image === 'object' && image?.url ? image : undefined
}

function webURL(value: string, origin?: string): URL | undefined {
  try {
    const url = new URL(value, origin)
    if (url.protocol === 'https:' || url.protocol === 'http:') return url
  } catch {
    // Invalid CMS URLs fall back to the route URL.
  }
}

export function siteOrigin(settings?: Pick<SiteSetting, 'canonicalOrigin'>) {
  return (webURL(settings?.canonicalOrigin ?? '') ?? new URL(getServerSideURL())).origin
}

type SEOFields = { title?: string | null; description?: string | null; image?: Media | number | null; canonical?: string | null; noIndex?: boolean | null }

export function pageMetadata({ title, description, path, settings, meta, image, article, noIndex }: {
  title: string
  description: string
  path: string
  settings?: SiteSetting
  meta?: SEOFields | null
  image?: Media | number | null
  article?: boolean
  noIndex?: boolean
}): Metadata {
  const origin = siteOrigin(settings)
  const brand = settings?.organizationName || dictionary.brandName
  const heading = meta?.title?.trim() || title
  const pageTitle = heading.includes(brand) ? heading : `${heading} | ${brand}`
  const summary = meta?.description?.trim() || description
  const canonical = (webURL(meta?.canonical?.trim() || path, origin) ?? new URL(path, origin)).href
  const media = publicMedia(meta?.image) ?? publicMedia(image) ?? publicMedia(settings?.socialImage)
  const socialURL = webURL(media?.url || '/brand/hero.webp', origin)?.href
  return {
    title: pageTitle,
    description: summary,
    alternates: { canonical },
    robots: noIndex || meta?.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: pageTitle,
      description: summary,
      url: canonical,
      type: article ? 'article' : 'website',
      siteName: brand,
      locale: 'fa_IR',
      images: socialURL ? [{ url: socialURL, alt: media?.alt || dictionary.heroImageAlt }] : undefined,
    },
    twitter: { card: 'summary_large_image', title: pageTitle, description: summary, images: socialURL ? [socialURL] : undefined },
  }
}

export function StructuredData({ data }: { data: Record<string, unknown> }) {
  // A CMS value cannot close the JSON-LD script element.
  const json = JSON.stringify(data).replaceAll('<', String.fromCharCode(92) + 'u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
