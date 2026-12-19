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
  it('keeps the inquiry when internal email fails and omits submitted details from the notification', async () => {
    const { saveInquiry } = await import('../../src/lib/queries/inquiries')
    const message = `پیام آزمایشی برای بررسی اعلان ${marker}`
    const input = validateInquiry({ ...valid, company: marker, message })!
    const recipient = 'inquiries@example.invalid'
    vi.stubEnv('INQUIRY_NOTIFICATION_TO', recipient)
    const failureLog = vi.spyOn(console, 'error').mockImplementation(() => {})
    const send = vi.spyOn(payload, 'sendEmail').mockRejectedValue(new Error('SMTP unavailable'))

    try {
      expect(await saveInquiry(input, `${marker}-email`)).toBe('saved')
      expect(send).toHaveBeenCalledOnce()
      expect(send).toHaveBeenCalledWith(expect.objectContaining({ to: recipient }))
      expect(JSON.stringify(send.mock.calls)).not.toContain(message)
      expect(JSON.stringify(send.mock.calls)).not.toContain(input.phone)
      const { totalDocs } = await payload.find({ collection: 'inquiry-submissions', where: { message: { equals: message } } })
      expect(totalDocs).toBe(1)
      expect(failureLog).toHaveBeenCalledWith('Inquiry notification could not be sent')
    } finally {
      send.mockRestore()
      failureLog.mockRestore()
      vi.unstubAllEnvs()
    }
  })
  it('rejects products in unpublished categories without consuming the submission quota', async () => {
    const { saveInquiry } = await import('../../src/lib/queries/inquiries')
    const context = { disableRevalidate: true }
    const category = await payload.create({ collection: 'product-categories', locale: 'fa', context, data: {
      title: 'دسته پیش‌نویس', slug: marker, _status: 'draft',
    } })
    const product = await payload.create({ collection: 'products', locale: 'fa', context, data: {
      title: 'محصول آزمایشی', slug: marker, category: category.id, _status: 'published',
    } })
    const input = validateInquiry({ ...valid, company: marker })!
    const client = `${marker}-category`
    try {
      for (let attempt = 0; attempt < 6; attempt++) {
        expect(await saveInquiry({ ...input, product: product.id }, client)).toBe('invalid')
      }
      await payload.update({ collection: 'product-categories', id: category.id, context, locale: 'fa', data: { _status: 'published' } })
      expect(await saveInquiry({ ...input, product: product.id }, client)).toBe('saved')
    } finally {
      await payload.delete({ collection: 'inquiry-submissions', where: { product: { equals: product.id } } })
      await payload.delete({ collection: 'products', id: product.id, context })
      await payload.delete({ collection: 'product-categories', id: category.id, context })
    }
  })
})
