import Link from 'next/link'
import { Logo } from '@/components/Logo/Logo'
import { CMSLink } from '@/components/Link'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { getCachedGlobal } from '@/lib/queries/globals'
import { copy } from '@/lib/site'

export async function Footer() {
  const footer = await getCachedGlobal('footer', 1)()
  return (
    <footer className="site-wrap site-footer">
      <div className="site-footer-panel site-glass">
        <div>
          <Link href="/">
            <Logo />
          </Link>
          <p>{copy.footerDescription}</p>
        </div>
        <nav aria-label={copy.quickLinks}>
          {footer.navItems?.map(({ link, id }) => (
            <CMSLink key={id || link.label} {...link} />
          ))}
          <Link href="/privacy">{copy.privacy.title}</Link>
        </nav>
        <ThemeSelector />
      </div>
    </footer>
  )
}
