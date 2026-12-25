type SitemapDocument = {
  meta?: { canonical?: string | null; noIndex?: boolean | null } | null
  updatedAt?: string | null
}

export type SitemapEntry = { loc: string; lastmod?: string }

function parseWebURL(value: string | undefined, base?: string): URL | undefined {
  if (!value?.trim()) return undefined

  try {
    const url = new URL(value.trim(), base)
    if (url.protocol === 'https:' || url.protocol === 'http:') return url
  } catch {
    // Invalid CMS or environment URLs fall back to the configured site URL.
  }
}

export function normalizeSiteOrigin(value: string | null | undefined, fallback: string): string {
  const normalize = (candidate: string | null | undefined) => {
    if (!candidate?.trim()) return undefined
    const trimmed = candidate.trim()
    if (/^[a-z][a-z\d+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) return undefined
    const absolute = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    return parseWebURL(absolute)?.origin
  }

  return normalize(value) ?? normalize(fallback) ?? 'https://charkhaban.com'
}

export function createSitemapEntry(origin: string, path: string, document: SitemapDocument): SitemapEntry | null {
  if (document.meta?.noIndex) return null

  const loc = new URL(path, origin).href
  const canonical = document.meta?.canonical?.trim()
  if (canonical) {
    const canonicalURL = parseWebURL(canonical, origin)
    if (canonicalURL && canonicalURL.href !== loc) return null
  }

  return { loc, ...(document.updatedAt ? { lastmod: document.updatedAt } : {}) }
}

export function encodedSlugPath(prefix: string, slug: string): string {
  const encoded = encodeURIComponent(slug)
  return prefix ? `${prefix}/${encoded}` : `/${encoded}`
}
