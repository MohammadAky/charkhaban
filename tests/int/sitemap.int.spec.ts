import { describe, expect, it } from 'vitest'
import { Pages } from '../../src/cms/collections/Pages'
import { Posts } from '../../src/cms/collections/Posts'
import { createSitemapEntry, encodedSlugPath, normalizeSiteOrigin } from '../../src/lib/queries/sitemap'

function findField(value: unknown, name: string): Record<string, unknown> | undefined {
  if (Array.isArray(value)) {
    for (const item of value) {
      const field = findField(item, name)
      if (field) return field
    }
    return undefined
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (record.name === name) return record
    for (const item of Object.values(record)) {
      const field = findField(item, name)
      if (field) return field
    }
  }
  return undefined
}

describe('sitemap URL helpers', () => {
  it('configures canonical and noIndex fields on both sitemap collections', () => {
    for (const collection of [Pages, Posts]) {
      expect(findField(collection.fields, 'canonical')).toMatchObject({ name: 'canonical', type: 'text' })
      expect(findField(collection.fields, 'noIndex')).toMatchObject({ name: 'noIndex', type: 'checkbox', defaultValue: false })
    }
  })

  it('uses the CMS canonical origin and strips its path', () => {
    expect(normalizeSiteOrigin('https://www.charkhab.com/cms/path', 'http://localhost:3000')).toBe('https://www.charkhab.com')
  })

  it('normalizes a bare deployment hostname and falls back for invalid values', () => {
    expect(normalizeSiteOrigin('charkhab.example', 'http://localhost:3000')).toBe('https://charkhab.example')
    expect(normalizeSiteOrigin(undefined, 'http://localhost:3000/base')).toBe('http://localhost:3000')
  })

  it('omits noindex documents and canonical URLs that point elsewhere', () => {
    expect(createSitemapEntry('https://charkhab.com', '/posts/article', { meta: { noIndex: true }, updatedAt: '2026-01-01' })).toBeNull()
    expect(createSitemapEntry('https://charkhab.com', '/posts/article', { meta: { canonical: 'https://other.example/article' }, updatedAt: '2026-01-01' })).toBeNull()
    expect(createSitemapEntry('https://charkhab.com', '/posts/article', { meta: { canonical: 'https://charkhab.com/other' }, updatedAt: '2026-01-01' })).toBeNull()
  })

  it('keeps canonical documents and encodes slugs as a single URL path segment', () => {
    const path = encodedSlugPath('/posts', 'آب و فاضلاب')
    expect(path).toBe('/posts/%D8%A2%D8%A8%20%D9%88%20%D9%81%D8%A7%D8%B6%D9%84%D8%A7%D8%A8')
    expect(createSitemapEntry('https://charkhab.com', path, {
      meta: { canonical: `https://charkhab.com${path}`, noIndex: false },
      updatedAt: '2026-01-01',
    })).toEqual({ loc: `https://charkhab.com${path}`, lastmod: '2026-01-01' })
  })
})
