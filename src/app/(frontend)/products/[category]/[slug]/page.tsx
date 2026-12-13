import { CheckCircle2, Droplets, Factory, FlaskConical, Layers } from 'lucide-react'
import { draftMode } from 'next/headers'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { RelatedProducts } from '@/components/site/Cards'
import { ActionLink, Breadcrumbs, Gallery, Photo, SectionHeading } from '@/components/site/Primitives'
import { productCategoryPath, productPath } from '@/components/site/routes'
import { pageMetadata, publicMedia, siteOrigin, StructuredData } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getProductBySlug, getSiteSettings } from '@/lib/queries/catalog'

export { getProductStaticParams as generateStaticParams } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
const numbers = new Intl.NumberFormat('fa-IR')
const currencyLabels = { IRR: labels.currencyIRR, IRT: labels.currencyIRT, USD: labels.currencyUSD, EUR: labels.currencyEUR }
const inventory = {
  available: { text: labels.inventoryAvailable, schema: 'InStock' },
  'on-order': { text: labels.inventoryOnOrder, schema: 'MadeToOrder' },
  unavailable: { text: labels.inventoryUnavailable, schema: 'OutOfStock' },
}
const categoryIcons = { 'industrial-wastewater': Factory, 'wastewater-treatment': Factory, 'water-treatment': Droplets, 'treatment-chemicals': FlaskConical }

type Props = { params: Promise<{ category: string; slug: string }> }

export default async function ProductDetailPage({ params }: Props) {
  const { category, slug } = await params
  const path = productPath(category, slug)
  const rawPath = `/products/${category}/${slug}`
  const [product, settings, preview] = await Promise.all([getProductBySlug({ category, slug }), getSiteSettings(), draftMode()])
  if (!product) return <PayloadRedirects url={rawPath} />

  const categoryName = typeof product.category === 'object' && product.category?.title || labels.category
  const image = publicMedia(product.heroImage)
  const price = product.showPrice && typeof product.price === 'number' && product.currency ? product.price : undefined
  const status = product.showInventory && product.inventoryStatus && product.inventoryStatus !== 'unknown'
    ? inventory[product.inventoryStatus]
    : undefined
  const origin = siteOrigin(settings)
  const Icon = categoryIcons[category as keyof typeof categoryIcons] || Layers

  return <article>
    <PayloadRedirects url={rawPath} disableNotFound />
    {preview.isEnabled && <LivePreviewListener />}
    {!preview.isEnabled && <StructuredData data={{
      '@context': 'https://schema.org', '@type': 'Product',
      name: product.title, url: new URL(path, origin).href,
      ...(product.excerpt ? { description: product.excerpt } : {}),
      category: categoryName,
      ...(image?.url ? { image: new URL(image.url, origin).href } : {}),
      ...(price !== undefined && product.currency && product.currency !== 'IRT' ? {
        offers: {
          '@type': 'Offer', price, priceCurrency: product.currency, url: new URL(path, origin).href,
          ...(status ? { availability: `https://schema.org/${status.schema}` } : {}),
        },
      } : {}),
    }} />}
    <section className="site-page-intro site-detail-intro">
      <div className="site-container">
        <Breadcrumbs settings={settings} trail={[
          { name: labels.products, path: '/products' },
          { name: categoryName, path: productCategoryPath(category) },
          { name: product.title, path },
        ]} />
        <div className="site-detail-hero">
          <div>
            <p className="site-eyebrow">{categoryName}</p>
            <h1>{product.title}</h1>
            {product.excerpt && <p className="site-page-description">{product.excerpt}</p>}
            {(price !== undefined || status) && <dl className="site-detail-facts">
              {price !== undefined && product.currency && <div><dt>{labels.price}</dt><dd>{numbers.format(price)} {currencyLabels[product.currency]}</dd></div>}
              {status && <div><dt>{labels.inventory}</dt><dd>{status.text}</dd></div>}
            </dl>}
            <div className="site-actions">
              <ActionLink href={`/contact?product=${product.id}#inquiry`}>{labels.inquiryForProduct}</ActionLink>
            </div>
          </div>
          {image
            ? <Photo media={image} alt={product.title} sizes="(max-width: 760px) 100vw, 42vw" priority className="site-detail-photo" />
            : <div className="site-technical-art" aria-hidden><span><Icon size={64} strokeWidth={1.2} /></span></div>}
        </div>
      </div>
    </section>

    {(product.content || !!product.specifications?.length) && <div className="site-container site-section site-product-content">
      {product.content && <section>
        <SectionHeading title={labels.productOverview} />
        <RichText data={product.content} enableGutter={false} className="site-rich-text" />
      </section>}
      {!!product.specifications?.length && <section>
        <SectionHeading title={labels.specifications} />
        <dl className="site-specifications">
          {product.specifications.map(({ id, label, value, unit }) => <div key={id ?? label}>
            <dt>{label}</dt><dd>{value}{unit ? ` ${unit}` : ''}</dd>
          </div>)}
        </dl>
      </section>}
    </div>}

    {!!product.applications?.length && <section className="site-section site-section--wash">
      <div className="site-container">
        <SectionHeading title={labels.applications} />
        <div className="site-grid site-grid--three">{product.applications.map(({ id, title, description }) =>
          <article className="site-service-card" key={id ?? title}>
            <span className="site-icon"><CheckCircle2 size={21} strokeWidth={1.6} aria-hidden /></span>
            <h3>{title}</h3>{description && <p>{description}</p>}
          </article>
        )}</div>
      </div>
    </section>}
    <Gallery images={product.gallery} />
    <RelatedProducts items={product.relatedProducts} />
  </article>
}

export async function generateMetadata({ params }: Props) {
  const { category, slug } = await params
  const [product, settings, preview] = await Promise.all([getProductBySlug({ category, slug }), getSiteSettings(), draftMode()])
  if (!product) return { robots: { index: false, follow: false } }
  return pageMetadata({
    title: product.title, description: product.excerpt || labels.productsDescription,
    path: productPath(category, slug), settings, meta: product.meta, image: product.heroImage, noIndex: preview.isEnabled,
  })
}
