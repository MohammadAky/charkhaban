import { PayloadRedirects } from '@/components/PayloadRedirects'
import { ProductCard } from '@/components/site/Cards'
import { EmptyState, InquiryBand, PageIntro, SectionHeading, TextLink } from '@/components/site/Primitives'
import { productCategoryPath } from '@/components/site/routes'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getCategoryBySlug, getProducts, getSiteSettings } from '@/lib/queries/catalog'

export { getProductCategoryStaticParams as generateStaticParams } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
type Props = { params: Promise<{ category: string }> }

export default async function ProductCategoryPage({ params }: Props) {
  const { category } = await params
  const path = productCategoryPath(category)
  const [document, settings] = await Promise.all([getCategoryBySlug(category), getSiteSettings()])
  if (!document) return <PayloadRedirects url={`/products/${category}`} />

  const products = await getProducts({ category: document.id })
  return <>
    <PayloadRedirects url={`/products/${category}`} disableNotFound />
    <PageIntro
      title={document.title}
      description={document.description || document.excerpt}
      trail={[{ name: labels.products, path: '/products' }, { name: document.title, path }]}
      settings={settings}
    />
    <section className="site-container site-section">
      <SectionHeading title={labels.categoryProducts} action={<TextLink href="/products">{labels.allProducts}</TextLink>} />
      {products.length > 0
        ? <div className="site-grid site-grid--three">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        : <EmptyState description={labels.productsEmpty} />}
    </section>
    <InquiryBand />
  </>
}

export async function generateMetadata({ params }: Props) {
  const { category } = await params
  const [document, settings] = await Promise.all([getCategoryBySlug(category), getSiteSettings()])
  if (!document) return { robots: { index: false, follow: false } }
  return pageMetadata({
    title: document.title,
    description: document.description || document.excerpt || labels.productsDescription,
    path: productCategoryPath(category),
    settings,
    meta: document.meta,
    image: document.image,
  })
}
