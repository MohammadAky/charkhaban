import type { Media, Product } from '@/payload-types'
import { getDictionary } from '@/lib/i18n'

export const copy = getDictionary('fa')

export const categoryPath = (slug: string) => `/products/${encodeURIComponent(slug)}`

export function productPath(product: Pick<Product, 'category' | 'slug'>) {
  if (typeof product.category !== 'object' || !product.category.slug || !product.slug) return null
  return `${categoryPath(product.category.slug)}/${encodeURIComponent(product.slug)}`
}

export const projectPath = (slug: string) => `/projects/${encodeURIComponent(slug)}`

export function mediaDocument(resource: Media | number | null | undefined) {
  return typeof resource === 'object' && resource?.url ? resource : null
}
