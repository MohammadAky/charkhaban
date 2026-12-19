import Link from 'next/link'
import { Logo } from '@/components/Logo/Logo'
import { getCachedGlobal } from '@/lib/queries/globals'
import { copy } from '@/lib/site'
import { HeaderNav } from './Nav'

export async function Header() {
  const data = await getCachedGlobal('header', 1)()
  return (
    <header className="site-header site-wrap">
      <div className="site-topbar site-glass">
        <Link href="/" className="site-home-link" aria-label={copy.home}>
          <Logo />
        </Link>
        <HeaderNav data={data} />
      </div>
    </header>
  )
}
