import { PayloadRedirects } from '@/components/PayloadRedirects'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import RichText from '@/components/RichText'
import {
  Action,
  Breadcrumbs,
  Gallery,
  Heading,
  ProductCards,
  SiteImage,
  StructuredData,
} from '@/components/site/Glass'
import { ProductInquiryPanel, ProductSectionNav } from '@/components/site/ProductSupport'
import { TechnicalIllustration } from '@/components/site/TechnicalIllustration'
import {
  getProductBySlug,
  getProducts,
  getRelatedProductsForProduct,
  getSiteSettings,
} from '@/lib/queries/catalog'
import { getPreviewContext } from '@/lib/queries/content'
import { categoryPath, copy, mediaDocument } from '@/lib/site'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'

type Props = { params: Promise<{ category: string; slug: string }> }

export async function generateStaticParams() {
  return (await getProducts()).flatMap(({ category, slug }) =>
    typeof category === 'object' && category.slug && slug
      ? [{ category: category.slug, slug }]
      : [],
  )
}

export async function generateMetadata({ params }: Props) {
  const { category, slug } = await params
  const product = await getProductBySlug({ category, slug })
  return generateMeta({
    doc: product,
    path: `${categoryPath(category)}/${encodeURIComponent(slug)}`,
  })
}

export default async function Product({ params }: Props) {
  const { category, slug } = await params
  const [product, { draft }] = await Promise.all([
    getProductBySlug({ category, slug }),
    getPreviewContext(),
  ])
  if (!product || typeof product.category !== 'object')
    return <PayloadRedirects url={`/products/${category}/${slug}`} />
  const categoryDocument = product.category
  const inventory = {
    available: copy.inventoryAvailable,
    unavailable: copy.inventoryUnavailable,
    'on-order': copy.inventoryOnOrder,
    unknown: null,
  }[product.inventoryStatus || 'unknown']
  const [related, settings] = await Promise.all([
    getRelatedProductsForProduct(product),
    getSiteSettings(),
  ])
  const imageURL = mediaDocument(product.heroImage)?.url
  const sections = [
    ...(product.content ? [{ id: 'product-overview', label: copy.productOverview }] : []),
    ...(product.specifications?.length
      ? [{ id: 'product-specifications', label: copy.specifications }]
      : []),
    ...(product.applications?.length
      ? [{ id: 'product-applications', label: copy.applications }]
      : []),
    ...(related.length ? [{ id: 'product-related', label: copy.relatedProducts }] : []),
  ]

  return (
    <article className="site-wrap site-page">
      {draft && <LivePreviewListener />}
      {!draft && !product.meta?.noIndex && (
        <StructuredData
          data={{
            '@type': 'Product',
            name: product.title,
            url: product.meta?.canonical || new URL(`${categoryPath(category)}/${encodeURIComponent(slug)}`, getServerSideURL()).href,
            category: categoryDocument.title,
            ...(product.excerpt ? { description: product.excerpt } : {}),
            ...(imageURL ? { image: new URL(imageURL, getServerSideURL()).href } : {}),
          }}
        />
      )}
      <Breadcrumbs
        trail={[
          { title: copy.products, href: '/products' },
          { title: categoryDocument.title, href: categoryPath(category) },
          { title: product.title },
        ]}
      />
      <header className="site-detail-hero site-glass">
        <div>
          <Heading
            title={product.title}
            eyebrow={categoryDocument.title}
            description={product.excerpt}
          />
          {product.showPrice && typeof product.price === 'number' && (
            <p>
              {copy.price} · {new Intl.NumberFormat('fa').format(product.price)}{' '}
              <bdi>{product.currency}</bdi>
            </p>
          )}
          {product.showInventory && inventory && (
            <p>
              {copy.inventory} · {inventory}
            </p>
          )}
          <Action href={`/contact?product=${product.id}#inquiry`} primary>
            {copy.inquiryForProduct}
          </Action>
        </div>
        {imageURL ? (
          <div className="site-card-image">
            <SiteImage
              resource={product.heroImage}
              priority
              sizes="(max-width: 700px) 90vw, 45vw"
            />
          </div>
        ) : (
          <TechnicalIllustration category={category} />
        )}
      </header>
      {!!sections.length && (
        <div className="site-product-nav-wrap">
          <ProductSectionNav items={sections} />
        </div>
      )}
      <div className="site-product-layout">
        <div className="site-product-main">
          {product.content && (
            <section id="product-overview" className="site-reading site-glass">
              <Heading title={copy.productOverview} level="h2" />
              <RichText data={product.content} enableGutter={false} />
            </section>
          )}
          {!!product.specifications?.length && (
            <section id="product-specifications" className="site-reading site-glass">
              <Heading title={copy.specifications} level="h2" />
              <dl className="site-specifications">
                {product.specifications.map(({ id, label, value, unit }) => (
                  <div key={id || label}>
                    <dt>{label}</dt>
                    <dd>
                      <bdi>
                        {value} {unit}
                      </bdi>
                    </dd>
                  </div>
                ))}
              </dl>
              <p>{copy.technicalNote}</p>
            </section>
          )}
          {!!product.applications?.length && (
            <section id="product-applications" className="site-reading site-glass">
              <Heading title={copy.applications} level="h2" />
              <ul className="site-detail-list">
                {product.applications.map(({ id, title, description }) => (
                  <li key={id || title}>
                    <strong>{title}</strong>
                    {description && <p>{description}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <ProductInquiryPanel product={product} settings={settings} />
      </div>
      <Gallery items={product.gallery} />
      {!!related.length && (
        <section id="product-related" className="site-section">
          <Heading title={copy.relatedProducts} level="h2" />
          <ProductCards products={related} />
        </section>
      )}
    </article>
  )
}
