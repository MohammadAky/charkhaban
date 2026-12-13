import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PayloadRequest, SanitizedCollectionConfig } from 'payload'
import { revalidateDelete, revalidatePage } from '../../src/cms/collections/Pages/hooks/revalidatePage'
import { revalidateRedirects } from '../../src/cms/hooks/revalidateRedirects'

const cache = vi.hoisted(() => ({ path: vi.fn(), tag: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: cache.path, revalidateTag: cache.tag }))

const collection = { slug: 'pages' } as SanitizedCollectionConfig
const request = (disabled = false) => ({ context: { disableRevalidate: disabled } }) as unknown as PayloadRequest

// Request and collection plumbing are omitted at this hook boundary. The hooks
// consume the document and request context, and never query the database.
function change(slug: string, status: 'draft' | 'published', previousSlug: string, previousStatus: 'draft' | 'published', disabled = false) {
  return revalidatePage({
    collection, context: {}, data: { slug, _status: status }, operation: 'update',
    doc: { id: 1, slug, _status: status },
    previousDoc: { id: 1, slug: previousSlug, _status: previousStatus },
    req: request(disabled),
  })
}

describe('page publication revalidation', () => {
  beforeEach(() => vi.clearAllMocks())

  it('invalidates both previous and current URLs when a published slug changes', () => {
    change('new-slug', 'published', 'old-slug', 'published')
    expect(cache.path).toHaveBeenCalledWith('/old-slug')
    expect(cache.path).toHaveBeenCalledWith('/new-slug')
    expect(cache.path).toHaveBeenCalledWith('/')
    expect(cache.tag).toHaveBeenCalledWith('pages', 'max')
    expect(cache.tag).toHaveBeenCalledWith('pages-sitemap', 'max')
  })

  it('invalidates the formerly published URL when unpublishing', () => {
    change('private-slug', 'draft', 'public-slug', 'published')
    expect(cache.path).toHaveBeenCalledWith('/public-slug')
    expect(cache.path).not.toHaveBeenCalledWith('/private-slug')
    expect(cache.tag).toHaveBeenCalledWith('pages-sitemap', 'max')
  })

  it('invalidates a deleted page URL and shared content', () => {
    revalidateDelete({ collection, context: {}, id: 1, doc: { id: 1, slug: 'deleted-page' }, req: request() })
    expect(cache.path).toHaveBeenCalledWith('/deleted-page')
    expect(cache.path).toHaveBeenCalledWith('/')
    expect(cache.tag).toHaveBeenCalledWith('pages', 'max')
  })

  it('leaves unpublished draft updates out of the public cache', () => {
    change('new-draft', 'draft', 'old-draft', 'draft')
    expect(cache.path).not.toHaveBeenCalled()
    expect(cache.tag).not.toHaveBeenCalled()
  })

  it('honors explicit revalidation suppression used by seed and test operations', () => {
    change('new-slug', 'published', 'old-slug', 'published', true)
    expect(cache.path).not.toHaveBeenCalled()
    expect(cache.tag).not.toHaveBeenCalled()
  })
})

it('skips redirect revalidation for a fixture created outside a Next request', async () => {
  cache.tag.mockClear()
  const doc = { id: 1, from: '/legacy' }
  const result = await revalidateRedirects({
    collection: { slug: 'redirects' } as SanitizedCollectionConfig,
    context: {},
    data: doc,
    doc,
    operation: 'create',
    previousDoc: undefined,
    req: request(true),
  })

  expect(result).toBe(doc)
  expect(cache.tag).not.toHaveBeenCalled()
})
