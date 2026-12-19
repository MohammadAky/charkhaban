import { createHash, randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { equipmentCategories, equipmentContent } from '../../src/cms/seed/equipment-content'
import labels from '../../src/lib/i18n/dictionaries/fa.json'
import { connectTestPayload } from '../helpers/fixtures'

const equipmentRoutes = equipmentContent.map(({ category, slug, title }) => ({
  path: `/products/${category}/${slug}`,
  title,
}))

const routes: { path: string; title?: string }[] = [
  { path: '/products', title: labels.products },
  { path: '/products/industrial-wastewater' },
  { path: '/products/industrial-wastewater/kit-pro' },
  { path: '/products/water-treatment/kit-aqua' },
  ...equipmentCategories.map(({ slug, title }) => ({ path: `/products/${slug}`, title })),
  ...equipmentRoutes,
  { path: '/services' },
  { path: '/about' },
  { path: '/contact' },
  { path: '/privacy', title: labels.privacy.title },
  { path: '/projects' },
  { path: '/projects/browser-fixture-project', title: 'پروژه آزمایشی سایت' },
  { path: '/posts' },
  { path: '/posts/industrial-wastewater-reuse', title: 'بازچرخانی پساب صنعتی از کجا شروع می‌شود؟' },
  { path: '/posts/choosing-water-treatment', title: 'انتخاب سامانه تصفیه آب بر پایه آنالیز ورودی' },
]

for (const { path, title } of routes) {
  test(`${path} renders a Persian page at 360px`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toBeVisible()
    await expect(heading).toHaveText(title ?? /\S/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    expect(errors).toEqual([])
  })
}

test('mobile navigation opens by keyboard and Escape restores focus', async ({ page }) => {
  await page.goto('/')
  const menuToggle = page.getByRole('button', { name: labels.menuOpen })
  await expect(menuToggle).toBeVisible()
  await menuToggle.press('Enter')

  const openToggle = page.getByRole('button', { name: labels.menuClose })
  await expect(openToggle).toHaveAttribute('aria-expanded', 'true')
  const navigation = page.getByRole('banner').getByRole('navigation', { name: labels.navigation })
  const links = navigation.getByRole('link')
  await expect(links.first()).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(links.first()).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await openToggle.press('ArrowDown')
  await expect(links.first()).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(navigation).toBeHidden()
  await expect(menuToggle).toBeFocused()
  await expect(menuToggle).toHaveAttribute('aria-expanded', 'false')
})

test('native inquiry posts without JavaScript or personal data in the URL', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } })
  const page = await context.newPage()
  const payload = await connectTestPayload('browser-native-inquiry')
  const formLabels = labels.inquiryForm
  const message = `درخواست بدون جاوااسکریپت ${randomUUID()}`
  const submissions = { message: { equals: message } }
  const identity = createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET}:direct-connection`)
    .digest('hex')
  const limits = { key: { like: identity } }

  try {
    await payload.delete({ collection: 'inquiry-limits', where: limits })
    await page.goto('/contact#inquiry')
    const form = page.locator('#inquiry form')
    await expect(form.locator('[name=website]')).toBeHidden()
    await expect(form.getByRole('link', { name: formLabels.privacyLink })).toHaveAttribute('href', '/privacy')
    await expect(page.getByRole('contentinfo').getByRole('link', { name: labels.privacy.title })).toHaveAttribute('href', '/privacy')
    await form.getByRole('textbox', { name: formLabels.name }).fill('درخواست مرورگر')
    await form.getByRole('textbox', { name: formLabels.phone }).fill('۰۹۱۲۳۴۵۶۷۸۹')
    await form.getByRole('textbox', { name: formLabels.message }).fill(message)

    const response = page.waitForResponse((response) =>
      new URL(response.url()).pathname === '/api/inquiry' && response.request().method() === 'POST')
    await form.getByRole('button', { name: formLabels.submit }).click()
    expect((await response).status()).toBe(303)
    await expect(page).toHaveURL(/\/contact\?inquiry=success#inquiry-status$/)
    await expect(page.getByText(formLabels.success, { exact: true })).toBeVisible()
    const { docs } = await payload.find({ collection: 'inquiry-submissions', where: submissions })
    expect(docs).toEqual([expect.objectContaining({ phone: '09123456789', status: 'new' })])
  } finally {
    await context.close()
    await payload.delete({ collection: 'inquiry-submissions', where: submissions })
    await payload.delete({ collection: 'inquiry-limits', where: limits })
    await payload.destroy()
  }
})

test('catalog sitemap lists each seeded equipment URL once', async ({ request }) => {
  const response = await request.get('/catalog-sitemap.xml')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('xml')
  const entries = Array.from((await response.text()).matchAll(/<loc>(.*?)<\/loc>/g), ([, loc]) => new URL(loc).pathname)
  for (const { path } of equipmentRoutes) {
    expect(entries.filter((entry) => entry === path), path).toHaveLength(1)
  }
})

test('CMS redirect sends a legacy URL to the catalog', async ({ page }) => {
  await page.goto('/browser-fixture-redirect')
  await expect(page).toHaveURL(/\/products$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(labels.products)
})

test('inquiry validates, persists, and accepts five requests before throttling', async ({ page, request }) => {
  const payload = await connectTestPayload('browser-js-inquiry')
  const formLabels = labels.inquiryForm
  const message = `درخواست آزمایشی مرورگر ${randomUUID()}`
  const input = { name: 'آزمایش مرورگر', phone: '۰۹۱۲۳۴۵۶۷۸۹', message }
  const identity = createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET}:direct-connection`)
    .digest('hex')
  const limits = { key: { like: identity } }
  const submissions = { message: { equals: message } }
  const matchesInquiry = (response: import('@playwright/test').Response) =>
    response.url().endsWith('/api/inquiry') && response.request().method() === 'POST'

  try {
    await payload.delete({ collection: 'inquiry-limits', where: limits })
    await page.goto('/contact#inquiry')
    await page.getByRole('textbox', { name: formLabels.name }).fill(input.name)
    await page.getByRole('textbox', { name: formLabels.phone }).fill('invalid phone')
    await page.getByRole('textbox', { name: formLabels.message }).fill(message)
    const submit = page.getByRole('button', { name: formLabels.submit })

    const invalid = page.waitForResponse(matchesInquiry)
    await submit.click()
    expect((await invalid).status()).toBe(400)
    await expect(page.getByText(formLabels.invalid, { exact: true })).toBeVisible()

    await page.getByRole('textbox', { name: formLabels.phone }).fill(input.phone)
    const accepted = page.waitForResponse(matchesInquiry)
    await submit.click()
    expect((await accepted).status()).toBe(200)
    await expect(page.getByText(formLabels.success, { exact: true })).toBeVisible()

    const followups = await Promise.all(
      Array.from({ length: 5 }, () => request.post('/api/inquiry', { data: input })),
    )
    expect(followups.map((response) => response.status()).sort()).toEqual([200, 200, 200, 200, 429])

    const { docs } = await payload.find({ collection: 'inquiry-submissions', where: submissions })
    expect(docs).toHaveLength(5)
    expect(docs).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: input.name, phone: '09123456789', locale: 'fa', status: 'new' }),
    ]))
  } finally {
    await payload.delete({ collection: 'inquiry-submissions', where: submissions })
    await payload.delete({ collection: 'inquiry-limits', where: limits })
    await payload.destroy()
  }
})
