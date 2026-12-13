import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { pageMetadata, StructuredData } from '../../src/components/site/seo'

describe('public SEO output', () => {
  it('escapes CMS values without changing the JSON data or closing its script', () => {
    const data = { '@type': 'Product', name: '</script><img src=x onerror=alert(1)>' }
    const markup = renderToStaticMarkup(createElement(StructuredData, { data }))
    const json = markup.slice(markup.indexOf('>') + 1, markup.lastIndexOf('</script>'))
    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toEqual(data)
  })
  it('uses the product route as the canonical and advertises a noIndex document correctly', () => {
    const metadata = pageMetadata({ title: 'اولترافیلتراسیون', description: 'معرفی فرایند', path: '/products/water-treatment/ultrafiltration', meta: { noIndex: true } })
    expect(new URL(String(metadata.alternates?.canonical)).pathname).toBe('/products/water-treatment/ultrafiltration')
    expect(metadata.robots).toEqual({ index: false, follow: true })
    expect(metadata.openGraph).toBeDefined()
    expect(metadata.twitter).toBeDefined()
  })
})
