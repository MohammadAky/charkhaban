import { randomBytes } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { connectTestPayload } from '../helpers/fixtures'
import { cleanupInquiryLimits } from '../../src/cms/maintenance/cleanupInquiryLimits'

const marker = `inquiry-cleanup-${randomBytes(8).toString('hex')}`

describe('inquiry limit cleanup', () => {
  let payload: Payload
  let expiredID: number
  let currentID: number
  const now = new Date()

  beforeAll(async () => {
    payload = await connectTestPayload()
    const [expired, current] = await Promise.all([
      payload.create({ collection: 'inquiry-limits', overrideAccess: true, data: {
        key: `${marker}:expired`, expiresAt: new Date(now.getTime() - 1).toISOString(),
      } }),
      payload.create({ collection: 'inquiry-limits', overrideAccess: true, data: {
        key: `${marker}:current`, expiresAt: new Date(now.getTime() + 60_000).toISOString(),
      } }),
    ])
    expiredID = expired.id
    currentID = current.id
  })

  afterAll(async () => {
    if (!payload) return
    await payload.delete({ collection: 'inquiry-limits', where: { key: { like: `${marker}%` } }, overrideAccess: true })
    await payload.destroy()
  })

  it('removes expired slots while preserving current slots and keeping the collection private', async () => {
    expect(await cleanupInquiryLimits(payload, now)).toBeGreaterThanOrEqual(1)

    await expect(payload.findByID({ collection: 'inquiry-limits', id: expiredID, overrideAccess: true })).rejects.toThrow()
    const current = await payload.findByID({ collection: 'inquiry-limits', id: currentID, overrideAccess: true })
    expect(current.key).toBe(`${marker}:current`)
    await expect(payload.find({ collection: 'inquiry-limits', overrideAccess: false, user: null })).rejects.toThrow()
  })

  it('enforces a maximum bounded batch size', async () => {
    await expect(cleanupInquiryLimits(payload, now, 1_001)).rejects.toThrow(RangeError)
  })
})
