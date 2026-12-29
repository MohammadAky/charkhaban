import { expect, test } from '@playwright/test'
import labels from '../../src/lib/i18n/dictionaries/fa.json'

const productPath = '/products/water-treatment/ultrafiltration'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('charkhaban:analytics', 'decline'))
})

for (const width of [320, 360, 900, 1440]) for (const theme of ['light', 'dark'] as const) {
  test(`catalog presentation fits ${width}px in ${theme} mode`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme: theme })
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))

    for (const path of ['/', '/products', '/products/water-treatment', productPath]) {
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if (width === 360 || width === 1440) {
        // Full-page capture alone does not load off-screen native lazy images.
        for (const image of await page.locator('main img').all()) {
          await image.scrollIntoViewIfNeeded()
          await expect(image).toHaveJSProperty('complete', true)
          expect(await image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
        }
        await page.evaluate(() => window.scrollTo(0, 0))
        await expect(page.getByRole('button', { name: labels.backToTop, exact: true })).toHaveCount(0)
        await page.screenshot({
          path: testInfo.outputPath(`${path === '/' ? 'home' : path === productPath ? 'detail' : path === '/products' ? 'catalog' : 'category'}-${width}-${theme}.png`),
          fullPage: true, animations: 'disabled',
        })
      }
    }
    expect(await page.locator('.site-product-inquiry').evaluate(el => getComputedStyle(el).position))
      .toBe(width > 1020 ? 'sticky' : 'static')
    const related = page.locator('#product-related .site-product-card h3 a')
    await expect(related).toHaveCount(3)
    const hrefs = await related.evaluateAll(links => links.map(link => link.getAttribute('href')))
    expect(new Set(hrefs).size).toBe(3)
    expect(hrefs).not.toContain(productPath)
    if (width === 320) {
      const actions = page.locator('.site-product-inquiry a')
      await actions.first().focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      await actions.last().focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      await expect(actions.last()).toBeFocused()
      const target = await actions.last().boundingBox()
      const navigation = await page.locator('.site-product-nav-wrap').boundingBox()
      expect(target!.y).toBeGreaterThanOrEqual(navigation!.y + navigation!.height)
    }
    expect(errors).toEqual([])
  })
}

test('discovery and category navigation lead to real catalog content', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const discovery = page.locator('#catalog-discovery')
  await expect(discovery.locator('.site-category-card')).toHaveCount(4)
  await discovery.locator('.site-category-card[href="/products/water-treatment"]').click()
  await expect(page).toHaveURL(/\/products\/water-treatment$/)
  await expect(page.locator('.site-product-card').first()).toBeVisible()
  await page.goto('/products')
  const link = page.locator('.site-catalog-nav a[href="#catalog-water-treatment"]')
  await link.click()
  await expect(page).toHaveURL(/#catalog-water-treatment$/)
  await expect(page.locator('#catalog-water-treatment')).toBeInViewport()
})

test('product section navigation and sidebar inquiry preserve product selection', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(productPath)
  await page.locator('.site-product-nav a[href="#product-specifications"]').click()
  await expect(page.locator('#product-specifications')).toBeInViewport()
  const box = await page.locator('#product-specifications').boundingBox()
  expect(box?.y).toBeGreaterThanOrEqual(60)
  const inquiry = page.locator('.site-product-inquiry').getByRole('link', { name: labels.inquiryForProduct, exact: true })
  const href = await inquiry.getAttribute('href')
  const productID = new URL(href!, 'http://localhost').searchParams.get('product')
  await inquiry.click()
  await expect(page).toHaveURL(/\/contact\?product=\d+#inquiry$/)
  await expect(page.getByRole('combobox', { name: labels.inquiryForm.product })).toHaveValue(productID!)
})

test('two home articles fill both desktop columns', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const grid = page.locator('.site-home-articles .site-grid')
  const cards = grid.locator('.site-article-card')
  await expect(cards).toHaveCount(2)
  const gridBox = await grid.boundingBox()
  for (const card of await cards.all()) {
    expect((await card.boundingBox())!.width).toBeGreaterThan(gridBox!.width * .45)
  }
})

test('a catalogue request opens the inquiry with a prepared message', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: labels.requestCatalogue }).click()
  await expect(page).toHaveURL(/\/contact\?request=catalogue#inquiry$/)
  await expect(page.getByRole('textbox', { name: labels.inquiryForm.message })).toHaveValue(labels.catalogueInquiryMessage)
})
