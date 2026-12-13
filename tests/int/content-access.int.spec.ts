import { randomBytes } from 'node:crypto'
import type { Payload } from 'payload'
import type { User } from '../../src/payload-types'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { connectTestPayload, pageData } from '../helpers/fixtures'

let payload: Payload
let admin: User
let editor: User
let author: User
let other: User
let publishedID: number
let draftID: number
const prefix = `access-${Date.now()}`
const context = { disableRevalidate: true }
const createdUsers: number[] = []
const createdPages: number[] = []
const preview = vi.hoisted(() => ({ enabled: false }))
vi.mock('next/headers', () => ({
  draftMode: async () => ({ isEnabled: preview.enabled }),
  headers: async () => new Headers(),
}))
vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(), revalidateTag: vi.fn(),
  unstable_cache: (callback: () => unknown) => callback,
}))

describe('content authorization against a dedicated PostgreSQL database', () => {
  beforeAll(async () => {
    payload = await connectTestPayload()
    const makeUser = async (role: 'admin' | 'editor' | 'author', suffix: string) => {
      const user = await payload.create({ collection: 'users', data: {
        role, name: suffix, email: `${prefix}-${suffix}@example.invalid`, password: randomBytes(32).toString('hex'),
      } })
      createdUsers.push(user.id)
      return user
    }
    admin = await makeUser('admin', 'admin')
    editor = await makeUser('editor', 'editor')
    author = await makeUser('author', 'author')
    other = await makeUser('author', 'other')
    const published = await payload.create({ collection: 'pages', user: admin, data: {
      ...pageData(`${prefix}-published`, 'صفحه منتشرشده'), _status: 'published', owner: admin.id,
    }, context, locale: 'fa' })
    const draft = await payload.create({ collection: 'pages', user: author, overrideAccess: false,
      data: { ...pageData(`${prefix}-draft`, 'پیش‌نویس شخصی'), _status: 'draft' }, context, locale: 'fa' })
    publishedID = published.id
    draftID = draft.id
    createdPages.push(publishedID, draftID)
  }, 120_000)

  afterAll(async () => {
    if (!payload) return
    for (const id of createdPages) await payload.delete({ collection: 'pages', id, context })
    for (const id of createdUsers) await payload.delete({ collection: 'users', id })
    await payload.destroy()
  }, 120_000)

  it('only exposes published content anonymously even when draft=true is requested', async () => {
    const result = await payload.find({ collection: 'pages', draft: true, overrideAccess: false,
      where: { id: { in: [publishedID, draftID] } }, locale: 'fa' })
    expect(result.docs.map(doc => doc.id)).toEqual([publishedID])
  })

  it('allows author editing own draft and denies another author', async () => {
    await payload.update({ collection: 'pages', id: draftID, user: author, overrideAccess: false,
      data: { title: 'ویرایش مجاز' }, context })
    await expect(payload.update({ collection: 'pages', id: draftID, user: other, overrideAccess: false,
      data: { title: 'ویرایش غیرمجاز' }, context })).rejects.toThrow()
  })

  it('rejects publication by author', async () => {
    await expect(payload.update({ collection: 'pages', id: draftID, user: author, overrideAccess: false,
      data: { _status: 'published' }, context })).rejects.toThrow()
  })

  it('allows editor to publish and unpublish', async () => {
    await payload.update({ collection: 'pages', id: draftID, user: editor, overrideAccess: false,
      data: { _status: 'published' }, context })
    await payload.update({ collection: 'pages', id: draftID, user: editor, overrideAccess: false,
      data: { _status: 'draft' }, context })
    const result = await payload.find({ collection: 'pages', overrideAccess: false, where: { id: { equals: draftID } } })
    expect(result.docs).toHaveLength(0)
  })

  it('denies anonymous user records and prevents editor privilege escalation', async () => {
    await expect(payload.find({ collection: 'users', overrideAccess: false })).rejects.toThrow()
    await expect(payload.update({ collection: 'users', id: editor.id, user: editor, overrideAccess: false,
      data: { role: 'admin' } })).rejects.toThrow()
  })

  it('keeps localized titles separate', async () => {
    await payload.update({ collection: 'pages', id: publishedID, data: { title: 'Published page' }, locale: 'en', context })
    const fa = await payload.findByID({ collection: 'pages', id: publishedID, locale: 'fa' })
    const en = await payload.findByID({ collection: 'pages', id: publishedID, locale: 'en' })
    expect(fa.title).toBe('صفحه منتشرشده')
    expect(en.title).toBe('Published page')
  })

  it('rejects duplicate slugs', async () => {
    await expect(payload.create({ collection: 'pages', data: {
      ...pageData(`${prefix}-published`, 'تکراری'), _status: 'published', owner: admin.id,
    }, user: admin, context })).rejects.toThrow()
  })

  it('query helpers resolve published documents and keep anonymous preview private', async () => {
    const { getPageBySlug, getPageStaticParams } = await import('../../src/lib/queries/content')
    expect((await getPageBySlug({ slug: `${prefix}-published` }))?.id).toBe(publishedID)
    expect(await getPageBySlug({ slug: `${prefix}-missing` })).toBeNull()
    preview.enabled = true
    expect(await getPageBySlug({ slug: `${prefix}-draft` })).toBeNull()
    preview.enabled = false
    const params = await getPageStaticParams()
    expect(params).toContainEqual({ slug: `${prefix}-published` })
    expect(params).not.toContainEqual({ slug: `${prefix}-draft` })
  })

  it('persists SEO indexing controls and excludes noncanonical or noindex pages from the sitemap', async () => {
    const { getPagesSitemap } = await import('../../src/lib/queries/pagesSitemap')
    const containsPage = async () => (await getPagesSitemap()).some(entry => new URL(entry.loc).pathname === `/${prefix}-published`)
    try {
      await payload.update({ collection: 'pages', id: publishedID, locale: 'fa', context, data: { meta: { noIndex: true } } })
      expect(await containsPage()).toBe(false)
      await payload.update({ collection: 'pages', id: publishedID, locale: 'fa', context, data: { meta: { noIndex: false, canonical: 'https://other.example/page' } } })
      expect(await containsPage()).toBe(false)
      await payload.update({ collection: 'pages', id: publishedID, locale: 'fa', context, data: { meta: { canonical: null } } })
      expect(await containsPage()).toBe(true)
    } finally {
      await payload.update({ collection: 'pages', id: publishedID, locale: 'fa', context, data: { meta: { noIndex: false, canonical: null } } })
    }
  })

  it('resolves private redirect routing fields server-side while denying public API access', async () => {
    const from = `/${prefix}-legacy`
    const redirect = await payload.create({ collection: 'redirects', user: admin,
      overrideAccess: false, data: { from, to: { type: 'custom', url: '/' } }, context })
    try {
      await expect(payload.find({ collection: 'redirects', overrideAccess: false })).rejects.toThrow()
      const { getRedirects } = await import('../../src/lib/queries/redirects')
      const routes = await getRedirects()
      const resolved = routes.find(route => route.from === from)
      expect(resolved?.to).toMatchObject({ type: 'custom', url: '/' })
      expect(resolved).not.toHaveProperty('createdAt')
      expect(resolved).not.toHaveProperty('updatedAt')
    } finally {
      await payload.delete({ collection: 'redirects', id: redirect.id, context })
    }
  })
})
