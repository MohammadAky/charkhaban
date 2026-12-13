import { PayloadRedirects } from '@/components/PayloadRedirects'
import { ProductCard } from '@/components/site/Cards'
import { EmptyState, InquiryBand, PageIntro, SectionHeading, TextLink } from '@/components/site/Primitives'
import { productCategoryPath } from '@/components/site/routes'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getCategoryBySlug, getProductCategories, getProducts, getSiteSettings } from '@/lib/queries/catalog'
import Link from 'next/link'

export { getProductCategoryStaticParams as generateStaticParams } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
type Props = { params: Promise<{ category: string }> }

export default async function ProductCategoryPage({ params }: Props) {
  const { category } = await params
  const path = productCategoryPath(category)
  const [document, settings] = await Promise.all([getCategoryBySlug(category), getSiteSettings()])
  if (!document) return <PayloadRedirects url={`/products/${category}`} />

  const [products, categories] = await Promise.all([getProducts({ category: document.id }), getProductCategories()])
  return <div className="site-catalog-page">
    <PayloadRedirects url={`/products/${category}`} disableNotFound />
    <PageIntro
      title={document.title}
      description={document.description || document.excerpt}
      trail={[{ name: labels.products, path: '/products' }, { name: document.title, path }]}
      settings={settings}
    >
      <div className="site-catalog-summary"><span><strong>{new Intl.NumberFormat('fa-IR').format(products.length)}</strong> {labels.catalogUI.categoryCount}</span></div>
      <nav className="site-catalog-nav" aria-label={labels.catalogUI.catalogNavigation}>
        <Link href="/products">{labels.allProducts}</Link>
        {categories.map(item => <Link key={item.id} href={productCategoryPath(item.slug)} aria-current={item.id === document.id ? 'page' : undefined}>{item.title}</Link>)}
      </nav>
    </PageIntro>
    <section className="site-container site-section">
      <SectionHeading title={labels.categoryProducts} action={<TextLink href="/products">{labels.allProducts}</TextLink>} />
      {products.length > 0
        ? <div className="site-grid site-grid--catalog">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        : <EmptyState description={labels.productsEmpty} />}
    </section>
    <InquiryBand />
  </div>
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
