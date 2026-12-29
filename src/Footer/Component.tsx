import Link from 'next/link'
import { Logo } from '@/components/Logo/Logo'
import { CMSLink, getCMSLinkHref } from '@/components/Link'
import { getCachedGlobal } from '@/lib/queries/globals'
import { copy } from '@/lib/site'

export async function Footer() {
  const footer = await getCachedGlobal('footer', 1)()
  return (
    <footer className="site-wrap site-footer">
      <div className="site-footer-panel site-glass">
        <div className="site-footer-brand">
          <Link href="/">
            <Logo />
          </Link>
          <p>{copy.footerDescription}</p>
        </div>
        <nav aria-label={copy.quickLinks}>
          {footer.navItems?.map(({ link, id }) => (
            <CMSLink key={id || link.label} {...link} />
          ))}
          {!footer.navItems?.some(({ link }) => getCMSLinkHref(link) === '/privacy') && (
            <Link href="/privacy">{copy.privacy.title}</Link>
          )}
        </nav>
      </div>
    </footer>
  )
}
