import 'server-only'
import { createHash } from 'node:crypto'
import config from '@payload-config'
import { getPayload } from 'payload'
import { notifyInquiry } from '@/cms/email'
import type { InquiryInput } from '@/lib/inquiries/validation'

function uniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  if ('code' in error && error.code === '23505') return true
  if ('data' in error && error.data && typeof error.data === 'object' && 'errors' in error.data && Array.isArray(error.data.errors)) {
    if (error.data.errors.some((field: unknown) => Boolean(field && typeof field === 'object' && 'path' in field && field.path === 'key'))) return true
  }
  return 'cause' in error && error.cause !== error ? uniqueViolation(error.cause) : false
}

export async function saveInquiry(input: InquiryInput, client: string): Promise<'saved' | 'rateLimited' | 'invalid'> {
  const payload = await getPayload({ config })
  if (input.product) {
    const products = await payload.find({ collection: 'products', depth: 0, limit: 1, overrideAccess: false,
      where: { and: [{ id: { equals: input.product } }, { _status: { equals: 'published' } }] } })
    const product = products.docs[0]
    if (!product) return 'invalid'
    const categoryID = typeof product.category === 'object' ? product.category?.id : product.category
    const categories = await payload.find({ collection: 'product-categories', depth: 0, limit: 1, overrideAccess: false,
      where: { and: [{ id: { equals: categoryID } }, { _status: { equals: 'published' } }] } })
    if (!categories.docs.length) return 'invalid'
  }
  const bucket = Math.floor(Date.now() / 600_000)
  const identity = createHash('sha256').update(`${process.env.PAYLOAD_SECRET}:${client}`).digest('hex')
  let allowed = false
  // Unique slots are claimed atomically by PostgreSQL, including across workers.
  for (let slot = 0; slot < 5; slot++) {
    try {
      await payload.create({ collection: 'inquiry-limits', overrideAccess: true, data: {
        key: `${identity}:${bucket}:${slot}`, expiresAt: new Date((bucket + 1) * 600_000).toISOString(),
      } })
      allowed = true
      break
    } catch (error) {
      if (!uniqueViolation(error)) throw error
    }
  }
  if (!allowed) return 'rateLimited'
  await payload.create({ collection: 'inquiry-submissions', overrideAccess: true, data: {
    name: input.name, phone: input.phone, email: input.email || undefined, company: input.company || undefined,
    product: input.product, message: input.message, locale: 'fa', status: 'new',
  } })
  await notifyInquiry(payload)
  return 'saved'
}
