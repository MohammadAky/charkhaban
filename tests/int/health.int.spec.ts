import { beforeEach, describe, expect, it, vi } from 'vitest'

const readiness = vi.hoisted(() => ({ ready: true }))
vi.mock('../../src/lib/queries/health', () => ({ databaseReady: async () => readiness.ready }))
import { GET } from '../../src/app/(frontend)/api/health/route'

describe('readiness response contract', () => {
  beforeEach(() => { readiness.ready = true })
  it('returns an uncached readiness response', async () => {
    const response = await GET()
    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(await response.json()).toEqual({ status: 'ok' })
  })
  it('returns 503 without exposing database details on failure', async () => {
    readiness.ready = false
    const response = await GET()
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ status: 'unavailable' })
  })
})
