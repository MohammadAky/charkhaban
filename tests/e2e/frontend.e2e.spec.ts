import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { connectTestPayload } from '../helpers/fixtures'

test('Persian home is server rendered and fits 360px', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  const heading = page.getByRole('heading', { level: 1 })
  await expect(heading).toBeVisible()
  await expect(heading).toHaveText(/\S+/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page).toHaveTitle(/چرخابان/)
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/)
  expect(await response!.text()).toMatch(/<h1(?:\s[^>]*|)>[^<]+/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  expect(errors).toEqual([])
})

for (const path of ['/missing-test-page', '/unpublished-test']) {
  test(`${path} returns 404`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  })
}

test('admin requires authentication', async ({ page }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/login/)
})

test('an editor can open a page in the Payload rich-text editor', async ({ page }) => {
  const payload = await connectTestPayload('browser-editor')
  const email = `editor-${randomUUID()}@example.invalid`
  const password = randomUUID()
  let userID: number | undefined

  try {
    const user = await payload.create({
      collection: 'users',
      data: { name: 'Browser editor fixture', email, password, role: 'editor' },
    })
    userID = user.id
    const { docs: [home] } = await payload.find({ collection: 'pages', limit: 1, where: { slug: { equals: 'home' } } })
    expect(home).toBeDefined()

    const login = await page.request.post('/api/users/login', { data: { email, password } })
    expect(login.ok()).toBe(true)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const response = await page.goto(`/admin/collections/pages/${home.id}`)
    expect(response?.status()).toBe(200)
    await expect(page.locator('[contenteditable="true"]').first()).toBeVisible()
    expect(errors).toEqual([])
  } finally {
    if (userID !== undefined) await payload.delete({ collection: 'users', id: userID })
    await payload.destroy()
  }
})
