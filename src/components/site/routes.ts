import type { Product } from '@/payload-types'

export const productCategoryPath = (category: string) => `/products/${encodeURIComponent(category)}`
export const productPath = (category: string, slug: string) => `${productCategoryPath(category)}/${encodeURIComponent(slug)}`
export const postPath = (slug: string) => `/posts/${encodeURIComponent(slug)}`
export const projectPath = (slug: string) => `/projects/${encodeURIComponent(slug)}`

export function linkedProductPath(product: Pick<Product, 'category' | 'slug'>) {
  return typeof product.category === 'object' && product.category?.slug
    ? productPath(product.category.slug, product.slug)
    : undefined
}
