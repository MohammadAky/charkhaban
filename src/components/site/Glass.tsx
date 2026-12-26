import { ArrowDownLeft, ArrowLeft, ImageOff } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Media, Product } from '@/payload-types'
import { copy, mediaDocument, productPath } from '@/lib/site'
import { getServerSideURL } from '@/utilities/getURL'
import { TechnicalIllustration } from './TechnicalIllustration'

export function StructuredData({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(
    /</g,
    '\u003c',
  )
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

export function Action({
  href,
  children,
  primary = false,
}: {
  href: string
  children: ReactNode
  primary?: boolean
}) {
  return (
    <Link
      href={href}
      className={primary ? 'site-action site-action-primary' : 'site-action site-glass'}
    >
      {children}
      <ArrowLeft size={17} aria-hidden />
    </Link>
  )
}

export function Heading({
  title,
  description,
  eyebrow,
  level = 'h1',
}: {
  title: string
  description?: string | null
  eyebrow?: string
  level?: 'h1' | 'h2'
}) {
  const Title = level
  return (
    <div className="site-heading">
      {eyebrow && <p className="site-kicker">{eyebrow}</p>}
      <Title>{title}</Title>
      {description && <p className="site-description">{description}</p>}
    </div>
  )
}

export function Breadcrumbs({ trail }: { trail: { title: string; href?: string }[] }) {
  return (
    <nav className="site-crumbs" aria-label={copy.breadcrumbs}>
      <StructuredData
        data={{
          '@type': 'BreadcrumbList',
          itemListElement: [{ title: copy.home, href: '/' }, ...trail].map(
            ({ title, href }, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: title,
              ...(href ? { item: new URL(href, getServerSideURL()).href } : {}),
            }),
          ),
        }}
      />
      <ol>
        <li>
          <Link href="/">{copy.home}</Link>
        </li>
        {trail.map(({ title, href }, index) => (
          <li key={href || title}>
            {href ? (
              <Link href={href}>{title}</Link>
            ) : (
              <span aria-current={index === trail.length - 1 ? 'page' : undefined}>{title}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function SiteImage({
  resource,
  fallback,
  fallbackAlt = '',
  sizes,
  priority = false,
}: {
  resource?: Media | number | null
  fallback?: string
  fallbackAlt?: string
  sizes: string
  priority?: boolean
}) {
  const media = mediaDocument(resource)
  const src = media?.url || fallback
  if (!src) return <ImageOff className="site-image-placeholder" size={36} aria-hidden />
  return <Image src={src} alt={media?.alt || fallbackAlt} fill sizes={sizes} preload={priority} />
}

export function ProductCards({ products, compact = false }: { products: Product[]; compact?: boolean }) {
  const cards = products.flatMap((product) => {
    const href = productPath(product)
    return href ? [{ product, href }] : []
  })
  if (!cards.length) return <p className="site-empty site-glass">{copy.productsEmpty}</p>

  return (
    <div className="site-card-grid">
      {cards.map(({ product, href }, index) => (
        <article className="site-card site-glass site-product-card" key={product.id}>
          <div className="site-card-image">
            {mediaDocument(product.heroImage) ? (
              <SiteImage
                resource={product.heroImage}
                sizes={compact && index > 1
                  ? '(max-width: 700px) 92vw, (max-width: 960px) 45vw, 225px'
                  : '(max-width: 700px) 92vw, (max-width: 1200px) 45vw, 570px'}
              />
            ) : (
              <TechnicalIllustration category={typeof product.category === 'object' ? product.category.slug : ''} compact />
            )}
          </div>
          <div className="site-card-content">
            {!compact && typeof product.category === 'object' && <p className="site-kicker">{product.category.title}</p>}
            <h3><Link href={href}>{product.title}</Link></h3>
            {!compact && product.excerpt && <p>{product.excerpt}</p>}
            <span className="site-card-action" aria-hidden="true">
              {copy.viewProduct}
              <ArrowDownLeft size={20} aria-hidden />
            </span>
          </div>
        </article>
      ))}
    </div>
  )
}

export function Gallery({
  items,
}: {
  items?: { image: Media | number; id?: string | null }[] | null
}) {
  const images = (items || []).flatMap(({ image, id }) => {
    const media = mediaDocument(image)
    return media ? [{ media, key: id || media.id }] : []
  })
  if (!images.length) return null
  return (
    <section className="site-section">
      <Heading level="h2" title={copy.gallery} />
      <div className="site-card-grid">
        {images.map(({ media, key }) => (
          <a className="site-card-image site-gallery-image" href={media.url || undefined} key={key}>
            <SiteImage resource={media} sizes="(max-width: 700px) 92vw, 45vw" />
          </a>
        ))}
      </div>
    </section>
  )
}
