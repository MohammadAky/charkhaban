import { CategoryCard, ProductCard } from '@/components/site/Cards'
import { EmptyState, InquiryBand, PageIntro, SectionHeading } from '@/components/site/Primitives'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getProductCategories, getProducts, getSiteSettings } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
const path = '/products'

export default async function ProductsPage() {
  const [settings, categories, products] = await Promise.all([getSiteSettings(), getProductCategories(), getProducts()])
  return <>
    <PageIntro title={labels.products} description={labels.productsDescription} trail={[{ name: labels.products, path }]} settings={settings} />
    {!!categories.length && <section className="site-container site-section">
      <SectionHeading title={labels.productCategories} />
      <div className="site-grid site-grid--two">{categories.map((category) => <CategoryCard key={category.id} category={category} />)}</div>
    </section>}
    <section className="site-section site-section--wash">
      <div className="site-container">
        <SectionHeading title={labels.allProducts} />
        {products.length > 0
          ? <div className="site-grid site-grid--three">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          : <EmptyState description={labels.productsEmpty} />}
      </div>
    </section>
    <InquiryBand />
  </>
}

export async function generateMetadata() {
  return pageMetadata({ title: labels.products, description: labels.productsDescription, path, settings: await getSiteSettings() })
}
