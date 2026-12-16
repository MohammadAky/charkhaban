import { randomBytes } from 'node:crypto'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { selectTestDatabase } from './database'
import { seedCompany } from '../../src/cms/seed/company'

export const heading = (text: string) => ({
  root: {
    type: 'root', version: 1, direction: 'rtl' as const, format: '' as const, indent: 0,
    children: [{
      type: 'heading', version: 1, tag: 'h1', direction: 'rtl', format: '', indent: 0,
      children: [{ type: 'text', version: 1, detail: 0, format: 0, mode: 'normal', style: '', text }],
    }],
  },
})

export function pageData(slug: string, title: string): RequiredDataFromCollectionSlug<'pages'> {
  return {
    slug, title, hero: { type: 'lowImpact', richText: heading(title) },
    layout: [{ blockType: 'content', columns: [{ size: 'full', richText: {
      root: { ...heading(title).root, children: [{ ...heading(title).root.children[0], tag: 'h2' }] },
    } }] }],
    meta: { title, description: 'محتوای آزمایشی سایت چرخابان برای بررسی فنی.' },
  }
}

export async function connectTestPayload(): Promise<Payload> {
  selectTestDatabase()
  const { default: config } = await import('../../src/payload.config')
  return getPayload({ config })
}

export async function seedBrowserFixtures() {
  const payload = await connectTestPayload()
  await seedCompany(payload)
  const context = { disableRevalidate: true }
  const users = await payload.find({ collection: 'users', limit: 1 })
  if (!users.docs.length) {
    await payload.create({ collection: 'users', data: {
      name: 'Browser fixture', email: 'browser-fixture@example.invalid', password: randomBytes(32).toString('hex'), role: 'admin',
    } })
  }
  for (const [slug, title, status] of [
    ['home', 'چرخابان', 'published'], ['unpublished-test', 'پیش‌نویس آزمایشی', 'draft'],
  ] as const) {
    const data = { ...pageData(slug, title), _status: status }
    const existing = await payload.find({ collection: 'pages', draft: true, limit: 1, where: { slug: { equals: slug } } })
    if (existing.docs[0]) {
      await payload.update({ collection: 'pages', id: existing.docs[0].id, data, context, locale: 'fa' })
    } else {
      await payload.create({ collection: 'pages', data, context, locale: 'fa' })
    }
  }
  const project = await payload.find({ collection: 'projects', depth: 0, where: { slug: { equals: 'browser-project' } } })
  if (!project.docs.length) {
    await payload.create({ collection: 'projects', locale: 'fa', context, data: {
      title: 'پروژه آزمایشی', slug: 'browser-project', _status: 'published',
    } })
  }
  await payload.destroy()
}
