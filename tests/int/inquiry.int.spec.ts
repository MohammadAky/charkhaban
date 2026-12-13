import { randomBytes } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'
import { validateInquiry } from '../../src/lib/inquiries/validation'
import { connectTestPayload } from '../helpers/fixtures'

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }))

const valid = { name: 'درخواست آزمایشی', phone: '۰۹۱۲۱۲۳۴۵۶۷', company: '', email: '', message: 'درخواست بررسی سامانه تصفیه آب', website: '' }

describe('inquiry server validation', () => {
  it('normalizes Persian and Arabic phone digits', () => {
    expect(validateInquiry(valid)?.phone).toBe('09121234567')
    expect(validateInquiry({ ...valid, phone: '+٩٨٩١٢١٢٣٤٥٦٧' })?.phone).toBe('+989121234567')
  })
  it('rejects invalid fields and oversized messages', () => {
    for (const change of [{ name: 'x' }, { phone: '123' }, { email: 'bad' }, { message: 'x'.repeat(4001) }, { product: {} }, { product: -2 }]) {
      expect(validateInquiry({ ...valid, ...change })).toBeNull()
    }
  })
  it('does not coerce untrusted object values', () => {
    expect(validateInquiry(null)).toBeNull()
    expect(validateInquiry({ ...valid, name: { value: 'name' } })).toBeNull()
  })
})

describe('persisted submission and atomic throttling', () => {
  let payload: Payload
  const marker = `inquiry-test-${randomBytes(8).toString('hex')}`
  beforeAll(async () => { payload = await connectTestPayload() })
  afterAll(async () => {
    if (!payload) return
    await payload.delete({ collection: 'inquiry-submissions', where: { company: { equals: marker } }, overrideAccess: true })
    await payload.destroy()
  })
  it('stores accepted requests and caps concurrent submissions across shared storage', async () => {
    const { saveInquiry } = await import('../../src/lib/queries/inquiries')
    const input = validateInquiry({ ...valid, company: marker })!
    const results = await Promise.all(Array.from({ length: 7 }, () => saveInquiry(input, marker)))
    expect(results.filter(result => result === 'saved')).toHaveLength(5)
    expect(results.filter(result => result === 'rateLimited')).toHaveLength(2)
    const stored = await payload.find({ collection: 'inquiry-submissions', where: { company: { equals: marker } }, overrideAccess: true })
    expect(stored.totalDocs).toBe(5)
    await expect(payload.find({ collection: 'inquiry-submissions', overrideAccess: false, user: null })).rejects.toThrow()
  })
})
