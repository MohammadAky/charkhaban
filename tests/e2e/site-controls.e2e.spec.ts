import { expect, test } from '@playwright/test'
import labels from '../../src/lib/i18n/dictionaries/fa.json'

test('theme follows the system, persists an explicit choice, and changes by keyboard', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const toggle = page.getByRole('button', { name: labels.themeDark, exact: true })
  const normalBackground = await toggle.evaluate(el => getComputedStyle(el).backgroundColor)
  await toggle.hover()
  expect(await toggle.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe(normalBackground)
  await toggle.focus()
  await expect(toggle).toBeFocused()
  expect(await toggle.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe('none')
  await toggle.press('Enter')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: labels.themeLight, exact: true })).toBeVisible()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.goto('/products/water-treatment/ultrafiltration')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.getByRole('button', { name: labels.themeLight, exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(errors).toEqual([])
})

test('theme still works when browser storage is blocked', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addInitScript(() => {
    for (const method of ['getItem', 'setItem', 'removeItem']) {
      Object.defineProperty(Storage.prototype, method, {
        value() { throw new DOMException('Storage blocked', 'SecurityError') },
      })
    }
  })
  await page.goto('/contact')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: labels.themeLight, exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.getByRole('textbox', { name: labels.inquiryForm.name })).toBeVisible()
  expect(errors).toEqual([])
})

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`back to top returns the viewport and keyboard focus (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/')
    const button = page.getByRole('button', { name: labels.backToTop, exact: true })
    await expect(button).toHaveCount(0)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(button).toBeVisible()
    const normalBackground = await button.evaluate(el => getComputedStyle(el).backgroundColor)
    await button.hover()
    expect(await button.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe(normalBackground)
    await button.focus()
    expect(await button.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe('none')
    await button.press('Enter')
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5)
    await expect(page.locator('#main-content')).toBeFocused()
    await expect(button).toHaveCount(0)
  })
}

for (const width of [320, 360, 900, 1024, 1440]) {
  test(`day and night controls fit ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')
    const toggle = page.getByRole('button', { name: labels.themeDark, exact: true })
    await expect(toggle).toBeVisible()
    const box = await toggle.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await toggle.click()
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if (width === 360 || width === 1440) {
        await page.screenshot({ path: testInfo.outputPath(`home-${width}-${theme}.png`), animations: 'disabled' })
      }
    }
  })
}
