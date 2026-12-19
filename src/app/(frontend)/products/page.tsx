import Link from 'next/link'
import { Breadcrumbs, Heading, ProductCards } from '@/components/site/Glass'
import { getProductCategories, getProducts } from '@/lib/queries/catalog'
import { categoryPath, copy } from '@/lib/site'
import { generateMeta } from '@/utilities/generateMeta'

export const revalidate = 600

export function generateMetadata() {
  return generateMeta({
    doc: { title: copy.products, excerpt: copy.productsDescription },
    path: '/products',
  })
}

export default async function Products() {
  const [categories, products] = await Promise.all([getProductCategories(), getProducts()])
  return (
    <div className="site-wrap site-page">
      <Breadcrumbs trail={[{ title: copy.products }]} />
      <Heading title={copy.products} description={copy.productsDescription} />
      {!!categories.length && (
        <nav className="site-actions site-category-nav" aria-label={copy.category}>
          <Link aria-current="page" className="site-action site-action-primary" href="/products">
            {copy.allProducts}
          </Link>
          {categories.map((category) => (
            <Link
              className="site-action site-glass"
              key={category.id}
              href={categoryPath(category.slug || '')}
            >
              {category.title}
            </Link>
          ))}
        </nav>
      )}
      <ProductCards products={products} />
    </div>
  )
}
