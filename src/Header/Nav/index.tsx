'use client'

import { Menu, Search, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import { CMSLink, getCMSLinkHref } from '@/components/Link'
import { copy } from '@/lib/site'
import type { Header } from '@/payload-types'

const fallback = [
  { label: copy.products, url: '/products' },
  { label: copy.services, url: '/services' },
  { label: copy.projects, url: '/projects' },
  { label: copy.articles, url: '/posts' },
  { label: copy.about, url: '/about' },
  { label: copy.contact, url: '/contact' },
].map((link) => ({ link: { ...link, type: 'custom' as const }, id: link.url }))

export function HeaderNav({ data }: { data: Header }) {
  const pathname = usePathname()
  return <Navigation key={pathname} data={data} pathname={pathname} />
}

function Navigation({ data, pathname }: { data: Header; pathname: string }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const items = data.navItems?.length ? data.navItems : fallback
  return (
    <div
      className="site-nav-group"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <nav id="site-navigation" className="site-nav" data-open={open} aria-label={copy.navigation}>
        {items.map(({ link, id }) => {
          const href = getCMSLinkHref(link)
          const current = Boolean(
            href && (pathname === href || (href !== '/' && pathname.startsWith(href + '/'))),
          )
          return (
            <CMSLink
              {...link}
              key={id || href}
              ariaCurrent={current ? (pathname === href ? 'page' : 'location') : undefined}
              onClick={() => setOpen(false)}
            />
          )
        })}
      </nav>
      <Link href="/search" aria-label={copy.search} className="site-icon-button site-glass">
        <Search size={20} aria-hidden />
      </Link>
      <button
        ref={toggle}
        type="button"
        className="site-nav-toggle site-icon-button site-glass"
        aria-label={open ? copy.menuClose : copy.menuOpen}
        aria-expanded={open}
        aria-controls="site-navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={21} aria-hidden /> : <Menu size={21} aria-hidden />}
      </button>
    </div>
  )
}
