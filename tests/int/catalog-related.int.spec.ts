import type { Payload } from 'payload'
import type { Product as CatalogProduct } from '../../src/payload-types'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { connectTestPayload } from '../helpers/fixtures'

vi.mock('next/cache', () => ({ unstable_cache: (callback: () => unknown) => callback, revalidatePath: vi.fn(), revalidateTag: vi.fn() }))
vi.mock('next/headers', () => ({ draftMode: async () => ({ isEnabled: false }) }))

let payload: Payload
let current: CatalogProduct
const categories: number[] = []
const products: CatalogProduct[] = []
const context = { disableRevalidate: true }
const prefix = `related-${Date.now()}`

describe('related product suggestions use only the public catalog', () => {
  beforeAll(async () => {
    payload = await connectTestPayload()
    for (const [suffix, status] of [['a', 'published'], ['b', 'published'], ['hidden', 'draft']] as const) {
      const doc = await payload.create({ collection: 'product-categories', locale: 'fa', context, data: {
        title: suffix, slug: `${prefix}-${suffix}`, _status: status,
      } })
      categories.push(doc.id)
    }
    for (const [index, title, category, status] of [
      [0, 'Main', 0, 'published'], [1, 'A fallback', 0, 'published'], [2, 'B fallback', 0, 'published'],
      [3, 'Explicit other category', 1, 'published'], [4, 'Draft', 0, 'draft'], [5, 'Hidden category', 2, 'published'],
    ] as const) {
      products.push(await payload.create({ collection: 'products', locale: 'fa', context, data: {
        title, slug: `${prefix}-${index}`, category: categories[category], _status: status,
      } }))
    }
    current = products[0]
  })

  afterAll(async () => {
    if (!payload) return
    for (const product of products) await payload.delete({ collection: 'products', id: product.id, context })
    for (const id of categories) await payload.delete({ collection: 'product-categories', id, context })
    await payload.destroy()
  })

  it('fills missing relations with other published products in the same category', async () => {
    const { getRelatedProductsForProduct } = await import('../../src/lib/queries/catalog')
    const related = await getRelatedProductsForProduct(current)
    expect(related.map(doc => doc.id)).toEqual([products[1].id, products[2].id])
  })

  it('prioritizes explicit public relations, deduplicates, and excludes self, drafts and hidden categories', async () => {
    const { getRelatedProductsForProduct } = await import('../../src/lib/queries/catalog')
    const related = await getRelatedProductsForProduct({ ...current,
      relatedProducts: [products[5].id, products[4].id, current.id, products[3], products[1].id, products[1].id],
    })
    expect(related.map(doc => doc.id)).toEqual([products[3].id, products[1].id, products[2].id])
  })

  it('respects the requested result limit', async () => {
    const { getRelatedProductsForProduct } = await import('../../src/lib/queries/catalog')
    expect(await getRelatedProductsForProduct(current, 0)).toEqual([])
    expect(await getRelatedProductsForProduct(current, 1)).toHaveLength(1)
  })
})
