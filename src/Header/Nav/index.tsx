'use client'

import { ChevronDown, Menu, Search, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import { CMSLink, getCMSLinkHref } from '@/components/Link'
import { ThemeToggle } from '@/components/site/ThemeToggle'
import { categoryPath, copy } from '@/lib/site'
import type { Header, ProductCategory } from '@/payload-types'

const fallback = [
  { label: copy.products, url: '/products' },
  { label: copy.services, url: '/services' },
  { label: copy.projects, url: '/projects' },
  { label: copy.articles, url: '/posts' },
  { label: copy.about, url: '/about' },
  { label: copy.contact, url: '/contact' },
].map((link) => ({ link: { ...link, type: 'custom' as const }, id: link.url }))

type Props = { data: Header; categories?: Pick<ProductCategory, 'title' | 'slug'>[] }

export function HeaderNav(props: Props) {
  const pathname = usePathname()
  return <Navigation key={pathname} {...props} pathname={pathname} />
}

function Navigation({ data, categories = [], pathname }: Props & { pathname: string }) {
  const [open, setOpen] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const catalogToggle = useRef<HTMLButtonElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLElement>(null)
  const items = data.navItems?.length ? data.navItems : fallback
  function close() {
    setOpen(false)
    setCatalogOpen(false)
  }
  return (
    <div
      className="site-nav-group"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && catalogOpen) {
          event.preventDefault()
          setCatalogOpen(false)
          catalogToggle.current?.focus()
        } else if (event.key === 'Escape' && open) {
          event.preventDefault()
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <button
        ref={toggle}
        type="button"
        className="site-nav-toggle site-icon-button site-glass"
        aria-label={open ? copy.menuClose : copy.menuOpen}
        aria-expanded={open}
        aria-controls="site-navigation"
        onClick={() => open ? close() : setOpen(true)}
        onKeyDown={(event) => {
          if (open && event.key === 'ArrowDown') {
            event.preventDefault()
            menu.current?.querySelector('a')?.focus()
          }
        }}
      >
        {open ? <X size={21} aria-hidden /> : <Menu size={21} aria-hidden />}
      </button>
      <nav ref={menu} id="site-navigation" className="site-nav" data-open={open} aria-label={copy.navigation}>
        {!items.some(({ link }) => getCMSLinkHref(link) === '/') && (
          <Link href="/" aria-current={pathname === '/' ? 'page' : undefined} onClick={close}>{copy.home}</Link>
        )}
        {items.map(({ link, id }) => {
          const href = getCMSLinkHref(link)
          const current = Boolean(
            href && (pathname === href || (href !== '/' && pathname.startsWith(href + '/'))),
          )
          const item = (
            <CMSLink
              {...link}
              key={id || href}
              ariaCurrent={current ? (pathname === href ? 'page' : 'location') : undefined}
              onClick={close}
            />
          )
          if (href !== '/products' || !categories.length) return item
          return (
            <div
              className="site-nav-products"
              key={id || href}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 851px)').matches) {
                  setCatalogOpen(true)
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) {
                  setCatalogOpen(false)
                }
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setCatalogOpen(false)
              }}
            >
              {item}
              <button
                type="button"
                ref={catalogToggle}
                aria-label={copy.catalogUI.catalogNavigation}
                aria-controls="site-product-menu"
                aria-expanded={catalogOpen}
                onClick={() => setCatalogOpen(!catalogOpen)}
              >
                <ChevronDown size={16} aria-hidden />
              </button>
              <div id="site-product-menu" hidden={!catalogOpen}>
                {categories.map(({ slug, title }) => (
                  <Link key={slug} href={categoryPath(slug)} onClick={close}>{title}</Link>
                ))}
              </div>
            </div>
          )
        })}
      </nav>
      <Link href="/search" aria-label={copy.search} className="site-icon-button site-glass">
        <Search size={20} aria-hidden />
      </Link>
      <ThemeToggle darkLabel={copy.themeDark} lightLabel={copy.themeLight} />
    </div>
  )
}
