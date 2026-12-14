import { expect, test } from '@playwright/test'

test('Persian home is server rendered and fits 360px', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  await expect(page.locator('h1')).toContainText('آینده آب را دوباره می‌سازیم')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page).toHaveTitle(/چرخابان/)
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/)
  expect(await response!.text()).toContain('چرخابان')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  expect(errors).toEqual([])
})

test('mobile menu opens, closes with Escape, and navigates to the catalog', async ({ page }) => {
  await page.goto('/')
  const openMenu = page.getByRole('button', { name: 'باز کردن منو' })
  const nav = page.getByRole('navigation', { name: 'منوی اصلی' })
  await expect(nav).toBeHidden()
  await openMenu.click()
  await expect(nav).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(nav).toBeHidden()
  await expect(openMenu).toBeFocused()
  await openMenu.click()
  await nav.getByRole('link', { name: 'محصولات' }).click()
  await expect(page).toHaveURL(/\/products$/, { timeout: 100_000 })
  await expect(nav).toBeHidden()
})

const publicPages = [
  ['/products', 'محصولات'],
  ['/products/industrial-wastewater', 'تصفیه و بازچرخانی'],
  ['/products/industrial-wastewater/kit-pro', 'KIT-PRO'],
  ['/projects', 'پروژه‌ها و تجربه‌های اجرایی'],
  ['/projects/browser-project', 'پروژه آزمایشی'],
  ['/contact?product=kit-pro', 'درباره نیاز پروژه‌تان صحبت کنیم'],
  ['/posts/industrial-wastewater-reuse', 'بازچرخانی پساب صنعتی'],
  ['/search', 'جست‌وجو'],
] as const

for (const [path, title] of publicPages) {
  test(`${path} renders a public RTL page`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const response = await page.goto(path, { timeout: 110_000 })
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('h1')).toContainText(title)
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    expect(errors).toEqual([])
  })
}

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
