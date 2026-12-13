import type { PayloadRequest, SanitizedCollectionConfig } from 'payload'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { catalogRevalidation } from '../../src/cms/hooks/revalidateCatalog'

const cache = vi.hoisted(() => ({ path: vi.fn(), tag: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: cache.path, revalidateTag: cache.tag }))

const products = catalogRevalidation('products')
const categories = catalogRevalidation('product-categories')
const collection = { slug: 'products' } as SanitizedCollectionConfig
const req = {
  context: {},
  payload: { findByID: vi.fn() },
} as unknown as PayloadRequest

describe('catalog revalidation', () => {
  beforeEach(() => vi.resetAllMocks())

  it('invalidates both nested product URLs when category and slug change', async () => {
    await products.afterChange({
      collection, context: {}, data: {}, operation: 'update', req,
      doc: { slug: 'new-product', category: { id: 2, slug: 'new-category' }, _status: 'published' },
      previousDoc: { slug: 'old-product', category: { id: 1, slug: 'old-category' }, _status: 'published' },
    })

    expect(cache.path).toHaveBeenCalledWith('/products/old-category/old-product')
    expect(cache.path).toHaveBeenCalledWith('/products/new-category/new-product')
    expect(cache.path).toHaveBeenCalledWith('/products/old-category')
    expect(cache.path).toHaveBeenCalledWith('/products/new-category')
    expect(cache.path).toHaveBeenCalledWith('/')
    expect(cache.tag).toHaveBeenCalledWith('catalog-sitemap', { expire: 0 })
  })

  it('invalidates product pages when a parent category is unpublished', async () => {
    await categories.afterChange({
      collection, context: {}, data: {}, operation: 'update', req,
      doc: { slug: 'new-draft', _status: 'draft' },
      previousDoc: { slug: 'old-category', _status: 'published' },
    })

    expect(cache.path).toHaveBeenCalledWith('/products/old-category')
    expect(cache.path).toHaveBeenCalledWith('/(frontend)/products/[category]/[slug]', 'page')
    expect(cache.tag).toHaveBeenCalledWith('catalog', { expire: 0 })
  })

  it('invalidates shared content on product deletion when its category is missing', async () => {
    await products.afterDelete({
      collection, context: {}, id: 1, req,
      doc: { id: 1, slug: 'orphan', category: 42 },
    })

    expect(req.payload.findByID).toHaveBeenCalledWith(expect.objectContaining({ id: 42, disableErrors: true }))
    expect(cache.path).toHaveBeenCalledWith('/products')
    expect(cache.path).toHaveBeenCalledWith('/sitemap.xml')
    expect(cache.tag).toHaveBeenCalledWith('catalog', { expire: 0 })
  })
})
