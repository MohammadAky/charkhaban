import Link from 'next/link'
import { Breadcrumbs, Heading, ProductCards } from '@/components/site/Glass'
import { getProductCategories, getProducts } from '@/lib/queries/catalog'
import { categoryPath, copy } from '@/lib/site'
import { generateMeta } from '@/utilities/generateMeta'

export const revalidate = 600

export function generateMetadata() {
  return generateMeta({
    doc: { title: copy.productsTitle, excerpt: copy.productsDescription },
    path: '/products',
  })
}

export default async function Products() {
  const [categories, products] = await Promise.all([getProductCategories(), getProducts()])
  const groups = categories.map((category) => ({
    category,
    items: products.filter((product) => typeof product.category === 'object'
      ? product.category.id === category.id : product.category === category.id),
  })).filter(({ items }) => items.length)
  return (
    <div className="site-wrap site-page">
      <Breadcrumbs trail={[{ title: copy.products }]} />
      <Heading title={copy.products} description={copy.productsDescription} />
      {!!categories.length && (
        <nav className="site-actions site-catalog-nav" aria-label={copy.category}>
          {categories.map((category) => (
            <Link
              className="site-action site-glass"
              key={category.id}
              href={groups.some((group) => group.category.id === category.id)
                ? `#catalog-${encodeURIComponent(category.slug)}`
                : categoryPath(category.slug)}
            >
              {category.title}
            </Link>
          ))}
        </nav>
      )}
      {groups.map(({ category, items }) => (
        <section key={category.id} id={`catalog-${category.slug}`} className="site-section site-catalog-group">
          <div className="site-section-top">
            <Heading level="h2" title={category.title} />
            <Link className="site-text-link" href={categoryPath(category.slug)}>{copy.allProducts}</Link>
          </div>
          <ProductCards products={items} />
        </section>
      ))}
      {!groups.length && <ProductCards products={products} />}
    </div>
  )
}
