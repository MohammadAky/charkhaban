import type { PayloadRequest } from 'payload'

export async function catalogPreview(kind: 'products' | 'projects', data: Record<string, unknown>, req: PayloadRequest) {
  if (typeof data.slug !== 'string') return null
  let path = `/projects/${encodeURIComponent(data.slug)}`
  if (kind === 'products') {
    const category = data.category
    const id = typeof category === 'object' && category && 'id' in category ? category.id : category
    if (typeof id !== 'number' && typeof id !== 'string') return null
    const record = await req.payload.findByID({ collection: 'product-categories', id, req, depth: 0 })
    path = `/products/${record.slug}/${encodeURIComponent(data.slug)}`
  }
  return `/next/preview?${new URLSearchParams({ path, previewSecret: process.env.PREVIEW_SECRET || '' })}`
}
