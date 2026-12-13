import { CheckCircle2 } from 'lucide-react'
import { draftMode } from 'next/headers'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { RelatedProducts } from '@/components/site/Cards'
import { ProductInquiryPanel, ProductSectionNav } from '@/components/site/ProductSupport'
import { TechnicalIllustration } from '@/components/site/TechnicalIllustration'
import { ActionLink, Breadcrumbs, Gallery, Photo, SectionHeading } from '@/components/site/Primitives'
import { productCategoryPath, productPath } from '@/components/site/routes'
import { pageMetadata, publicMedia, siteOrigin, StructuredData } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getProductBySlug, getRelatedProductsForProduct, getSiteSettings } from '@/lib/queries/catalog'

export { getProductStaticParams as generateStaticParams } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
const numbers = new Intl.NumberFormat('fa-IR')
const currencyLabels = { IRR: labels.currencyIRR, IRT: labels.currencyIRT, USD: labels.currencyUSD, EUR: labels.currencyEUR }
const inventory = {
  available: { text: labels.inventoryAvailable, schema: 'InStock' },
  'on-order': { text: labels.inventoryOnOrder, schema: 'MadeToOrder' },
  unavailable: { text: labels.inventoryUnavailable, schema: 'OutOfStock' },
}

type Props = { params: Promise<{ category: string; slug: string }> }

export default async function ProductDetailPage({ params }: Props) {
  const { category, slug } = await params
  const path = productPath(category, slug)
  const rawPath = `/products/${category}/${slug}`
  const [product, settings, preview] = await Promise.all([getProductBySlug({ category, slug }), getSiteSettings(), draftMode()])
  if (!product) return <PayloadRedirects url={rawPath} />
  const related = await getRelatedProductsForProduct(product)

  const categoryName = typeof product.category === 'object' && product.category?.title || labels.category
  const image = publicMedia(product.heroImage)
  const price = product.showPrice && typeof product.price === 'number' && product.currency ? product.price : undefined
  const status = product.showInventory && product.inventoryStatus && product.inventoryStatus !== 'unknown'
    ? inventory[product.inventoryStatus]
    : undefined
  const origin = siteOrigin(settings)
  const sections = [
    { id: 'product-overview', label: labels.productOverview },
    ...(product.specifications?.length ? [{ id: 'product-specifications', label: labels.specifications }] : []),
    ...(product.applications?.length ? [{ id: 'product-applications', label: labels.applications }] : []),
    ...(related.length ? [{ id: 'product-related', label: labels.relatedProducts }] : []),
  ]

  return <article className="site-product-detail">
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
            : <TechnicalIllustration category={category} />}
        </div>
      </div>
    </section>

    {sections.length > 0 && <div className="site-product-nav-wrap"><div className="site-container"><ProductSectionNav items={sections} /></div></div>}

    <div className="site-container site-section site-product-layout">
      <div className="site-product-main">
      <section id="product-overview" className="site-product-section">
        <SectionHeading title={labels.productOverview} />
        {product.content
          ? <RichText data={product.content} enableGutter={false} className="site-rich-text" />
          : <p className="site-paragraph">{product.excerpt || labels.catalogUI.inquiryNote}</p>}
      </section>
      {!!product.specifications?.length && <section id="product-specifications" className="site-product-section">
        <SectionHeading title={labels.specifications} />
        <dl className="site-specifications">
          {product.specifications.map(({ id, label, value, unit }) => <div key={id ?? label}>
            <dt>{label}</dt><dd>{value}{unit ? ` ${unit}` : ''}</dd>
          </div>)}
        </dl>
      </section>}
      {!!product.applications?.length && <section id="product-applications" className="site-product-section">
        <SectionHeading title={labels.applications} />
        <div className="site-applications-list">{product.applications.map(({ id, title, description }) =>
          <article key={id ?? title}>
            <span className="site-icon"><CheckCircle2 size={21} strokeWidth={1.6} aria-hidden /></span>
            <h3>{title}</h3>{description && <p>{description}</p>}
          </article>
        )}</div>
      </section>}
      </div>
      <ProductInquiryPanel product={product} settings={settings} />
    </div>
    <Gallery images={product.gallery} />
    {related.length > 0 && <div id="product-related" className="site-related-wrap"><RelatedProducts items={related} /></div>}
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
