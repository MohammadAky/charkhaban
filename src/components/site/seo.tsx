import type { Metadata } from 'next'
import type { Media, SiteSetting } from '@/payload-types'
import { copy, mediaDocument } from '@/lib/site'
import { getServerSideURL } from '@/utilities/getURL'

export function publicMedia(image?: Media | number | null): Media | undefined {
  return mediaDocument(image) ?? undefined
}

function socialMedia(image?: Media | number | null) {
  const media = publicMedia(image)
  return media?.mimeType?.startsWith('image/') ? media : undefined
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
  const brand = settings?.organizationName || copy.brandName
  const heading = meta?.title?.trim() || title.trim() || brand
  const pageTitle = heading.includes(brand) ? heading : `${heading} | ${brand}`
  const summary = meta?.description?.trim() || description.trim() || copy.siteDescription
  const canonical = (webURL(meta?.canonical?.trim() || path, origin) ?? new URL(path, origin)).href
  const media = socialMedia(meta?.image) ?? socialMedia(image) ?? socialMedia(settings?.socialImage)
  const file = media?.sizes?.og?.url ? media.sizes.og : media
  const socialURL = file?.url && webURL(file.url, origin)
  const socialImage = socialURL && file
    ? {
        url: socialURL.href,
        alt: media?.alt || heading,
        width: file.width ?? undefined,
        height: file.height ?? undefined,
        type: file.mimeType ?? undefined,
      }
    : {
        url: new URL('/brand/home-preview.jpg', origin).href,
        alt: copy.homePreviewAlt,
        width: 1200,
        height: 630,
        type: 'image/jpeg',
      }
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
      images: [socialImage],
    },
    twitter: { card: 'summary_large_image', title: pageTitle, description: summary, images: [socialImage] },
  }
}

export function StructuredData({ data }: { data: Record<string, unknown> }) {
  // A CMS value cannot close the JSON-LD script element.
  const json = JSON.stringify(data).replaceAll('<', '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
