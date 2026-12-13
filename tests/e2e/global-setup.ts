import { seedCompany } from '../../src/cms/seed/company'
import { seedBrowserFixtures } from '../helpers/fixtures'

export default async function setup() {
  await seedBrowserFixtures(async (payload) => {
    await seedCompany(payload)

    const context = { disableRevalidate: true }
    const projectSlug = 'browser-fixture-project'
    const { docs: projects } = await payload.find({
      collection: 'projects',
      depth: 0,
      limit: 1,
      where: { slug: { equals: projectSlug } },
    })
    if (!projects.length) {
      await payload.create({
        collection: 'projects',
        locale: 'fa',
        context,
        data: { slug: projectSlug, generateSlug: false, title: 'پروژه آزمایشی سایت', _status: 'published' },
      })
    }

    const from = '/browser-fixture-redirect'
    const { docs: redirects } = await payload.find({
      collection: 'redirects',
      depth: 0,
      limit: 1,
      where: { from: { equals: from } },
    })
    if (!redirects.length) {
      await payload.create({
        collection: 'redirects',
        context,
        data: { from, to: { type: 'custom', url: '/products' } },
      })
    }
  })
}
