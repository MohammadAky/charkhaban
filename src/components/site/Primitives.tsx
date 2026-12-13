import { ArrowDownToLine, ArrowLeft, ChevronLeft, FileSearch, Waves } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { getDictionary } from '@/lib/i18n'
import type { Media, SiteSetting } from '@/payload-types'
import { publicMedia, siteOrigin, StructuredData } from './seo'

const labels = getDictionary('fa')

export function ActionLink({ href, children, variant = 'primary', download = false }: {
  href: string
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'light'
  download?: boolean
}) {
  const className = `site-button site-button--${variant}`
  if (download) return <a className={className} href={href} download>{children}<ArrowDownToLine size={17} aria-hidden /></a>
  return <Link className={className} href={href}>{children}<ArrowLeft size={17} aria-hidden /></Link>
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="site-text-link" href={href}>{children}<ArrowLeft size={17} aria-hidden /></Link>
}

export type Crumb = { name: string; path: string }

export function Breadcrumbs({ trail, settings }: { trail: Crumb[]; settings?: SiteSetting }) {
  const items = [{ name: labels.home, path: '/' }, ...trail]
  const origin = siteOrigin(settings)
  return <>
    <nav className="site-crumbs" aria-label={labels.breadcrumbs}>
      <ol>{items.map((item, index) => (
        <li key={item.path}>
          {index > 0 && <ChevronLeft size={13} aria-hidden />}
          {index === items.length - 1
            ? <span aria-current="page">{item.name}</span>
            : <Link href={item.path}>{item.name}</Link>}
        </li>
      ))}</ol>
    </nav>
    <StructuredData data={{
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem', position: index + 1, name: item.name, item: new URL(item.path, origin).href,
      })),
    }} />
  </>
}

export function PageIntro({ title, description, trail, settings, children, eyebrow }: {
  title: string
  description?: string | null
  trail: Crumb[]
  settings?: SiteSetting
  children?: ReactNode
  eyebrow?: string
}) {
  return <section className="site-page-intro">
    <div className="site-container">
      <Breadcrumbs trail={trail} settings={settings} />
      {eyebrow && <p className="site-eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {description && <p className="site-page-description">{description}</p>}
      {children}
    </div>
  </section>
}

export function SectionHeading({ title, description, action }: { title: string; description?: string | null; action?: ReactNode }) {
  return <div className="site-section-heading">
    <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
    {action}
  </div>
}

export function Photo({ media, fallback, alt, sizes, priority, className = '' }: {
  media?: Media | number | null
  fallback?: string
  alt?: string
  sizes: string
  priority?: boolean
  className?: string
}) {
  const asset = publicMedia(media)
  const src = asset?.url || fallback
  if (!src) return null
  return <div className={`site-photo ${className}`}>
    <Image src={src} alt={asset?.alt || alt || ''} fill sizes={sizes} preload={priority} />
  </div>
}

export function InquiryBand() {
  return <section className="site-section site-inquiry-band">
    <div className="site-container site-inquiry-inner">
      <Waves className="site-inquiry-waves" strokeWidth={0.7} aria-hidden />
      <div><h2>{labels.ctaTitle}</h2><p>{labels.ctaDescription}</p></div>
      <ActionLink href="/contact#inquiry" variant="light">{labels.inquiry}</ActionLink>
    </div>
  </section>
}

export function EmptyState({ description, children }: { description: string; children?: ReactNode }) {
  return <div className="site-empty">
    <span className="site-icon"><FileSearch size={22} aria-hidden /></span>
    <p>{description}</p>
    {children}
  </div>
}

export function Gallery({ images }: { images?: { image: Media | number; id?: string | null }[] | null }) {
  const media = images?.flatMap(({ image }) => publicMedia(image) ?? []) ?? []
  if (!media.length) return null
  return <section className="site-section site-container">
    <SectionHeading title={labels.gallery} />
    <div className="site-grid site-grid--three">{media.map((image) =>
      <a key={image.id} href={image.url!} target="_blank" rel="noopener noreferrer" className="site-reference-image" aria-label={`${labels.viewReferenceImage}: ${image.alt}`}>
        <Photo media={image} sizes="(max-width: 700px) 100vw, 33vw" className="site-gallery-photo" />
        <span>{image.alt}</span>
      </a>
    )}</div>
  </section>
}
