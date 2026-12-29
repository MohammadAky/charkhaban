import { notFound, permanentRedirect } from 'next/navigation'
import { Action, Breadcrumbs, Heading, ProductCards } from '@/components/site/Glass'
import { getProductCategories, getCategoryBySlug, getProducts } from '@/lib/queries/catalog'
import { categoryPath, copy, productPath } from '@/lib/site'
import { generateMeta } from '@/utilities/generateMeta'

type Props = { params: Promise<{ category: string }> }

export const revalidate = 600

export async function generateStaticParams() {
  return (await getProductCategories()).flatMap(({ slug }) => (slug ? [{ category: slug }] : []))
}

export async function generateMetadata({ params }: Props) {
  const { category } = await params
  const document = await getCategoryBySlug(category)
  return generateMeta({
    doc: document ? { ...document, excerpt: document.description || document.excerpt, heroImage: document.image } : null,
    path: categoryPath(category),
  })
}

export default async function Category({ params }: Props) {
  const { category } = await params
  const document = await getCategoryBySlug(category)
  if (!document) {
    const product = (await getProducts()).find(({ slug }) => slug === category)
    const href = product && productPath(product)
    if (href) permanentRedirect(href)
    notFound()
  }
  const products = await getProducts({ category: document.id })
  return (
    <div className="site-wrap site-page">
      <Breadcrumbs
        trail={[{ title: copy.products, href: '/products' }, { title: document.title }]}
      />
      <Heading title={document.title} description={document.description || document.excerpt} />
      <ProductCards products={products} />
      <Action href="/products">{copy.backToProducts}</Action>
    </div>
  )
}
