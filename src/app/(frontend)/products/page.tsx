import { CategoryCard, ProductCard } from '@/components/site/Cards'
import { EmptyState, InquiryBand, PageIntro, SectionHeading, TextLink } from '@/components/site/Primitives'
import { productCategoryPath } from '@/components/site/routes'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getProductCategories, getProducts, getSiteSettings } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
const path = '/products'
const numbers = new Intl.NumberFormat('fa-IR')

export default async function ProductsPage() {
  const [settings, categories, products] = await Promise.all([getSiteSettings(), getProductCategories(), getProducts()])
  const groups = categories.map(category => ({ category, items: products.filter(product =>
    (typeof product.category === 'object' ? product.category?.id : product.category) === category.id,
  ) }))
  return <div className="site-catalog-page">
    <PageIntro title={labels.products} description={labels.catalogUI.selectionDescription} trail={[{ name: labels.products, path }]} settings={settings} eyebrow={labels.catalogUI.selectionEyebrow}>
      <div className="site-catalog-summary"><span><strong>{numbers.format(products.length)}</strong> {labels.catalogUI.productCount}</span><span>{numbers.format(categories.length)} {labels.productCategories}</span></div>
      <nav className="site-catalog-nav" aria-label={labels.catalogUI.catalogNavigation}>
        {groups.map(({ category, items }) => <Link key={category.id} href={`#catalog-${category.slug}`}>{category.title}<span>{numbers.format(items.length)}</span></Link>)}
      </nav>
    </PageIntro>
    {!!categories.length && <section className="site-container site-section site-catalog-categories">
      <SectionHeading title={labels.productCategories} />
      <div className="site-grid site-grid--four">{groups.map(({ category, items }) => <CategoryCard key={category.id} category={category} count={items.length} />)}</div>
    </section>}
    <section className="site-section site-section--wash">
      <div className="site-container">
        {products.length > 0 ? groups.filter(group => group.items.length > 0).map(({ category, items }) => <section id={`catalog-${category.slug}`} className="site-catalog-group" key={category.id}>
          <SectionHeading title={category.title} description={category.excerpt} action={<TextLink href={productCategoryPath(category.slug)}>{labels.catalogUI.exploreCategory}</TextLink>} />
          <div className="site-grid site-grid--catalog">{items.map(product => <ProductCard key={product.id} product={product} />)}</div>
        </section>) : <EmptyState description={labels.productsEmpty} />}
      </div>
    </section>
    <InquiryBand />
  </div>
}

export async function generateMetadata() {
  return pageMetadata({ title: labels.products, description: labels.productsDescription, path, settings: await getSiteSettings() })
}
import Link from 'next/link'
