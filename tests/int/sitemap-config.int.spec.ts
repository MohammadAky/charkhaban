import { createRequire } from 'node:module'
import { afterEach, describe, expect, it, vi } from 'vitest'

const require = createRequire(import.meta.url)
const configPath = require.resolve('../../next-sitemap.config.cjs')
const load = () => { delete require.cache[configPath]; return require(configPath) }
afterEach(() => { vi.unstubAllEnvs(); delete require.cache[configPath] })

describe('sitemap build origin', () => {
  it('uses the public domain when no deployment URL is configured', () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', '')
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', '')
    expect(load().siteUrl).toBe('https://charkhaban.com')
  })

  it('normalizes a bare deployment hostname for the sitemap index', () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', '')
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'charkhaban.example')
    expect(load().siteUrl).toBe('https://charkhaban.example')
  })
  it('removes paths and rejects non-web protocols', () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://charkhaban.example/path')
    expect(load().siteUrl).toBe('https://charkhaban.example')
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'file:///private')
    expect(load).toThrow('HTTP or HTTPS')
  })
})
