import Link from 'next/link'
import { Logo } from '@/components/Logo/Logo'
import { MobileNavigation } from '@/components/site/MobileNavigation'
import { NavigationLinks } from '@/components/site/Navigation'
import { ActionLink } from '@/components/site/Primitives'
import { ThemeToggle } from '@/components/site/ThemeToggle'
import { getDictionary } from '@/lib/i18n'
import { getCachedGlobal } from '@/lib/queries/globals'

const labels = getDictionary('fa')

export async function Header() {
  const data = await getCachedGlobal('header', 1)()
  return <header className="site-header">
    <div className="site-container site-header-inner">
      <Link href="/" aria-label={labels.brandName}><Logo loading="eager" /></Link>
      <nav className="site-desktop-nav" aria-label={labels.navigation}><NavigationLinks items={data?.navItems} /></nav>
      <div className="site-header-actions">
        <div className="site-desktop-inquiry"><ActionLink href="/contact#inquiry">{labels.inquiry}</ActionLink></div>
        <ThemeToggle darkLabel={labels.themeDark} lightLabel={labels.themeLight} />
        <MobileNavigation openLabel={labels.menuOpen} closeLabel={labels.menuClose} navigationLabel={labels.navigation}>
          <NavigationLinks items={data?.navItems} />
          <ActionLink href="/contact#inquiry">{labels.inquiry}</ActionLink>
        </MobileNavigation>
      </div>
    </div>
  </header>
}
