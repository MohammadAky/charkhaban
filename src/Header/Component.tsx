import Link from 'next/link'
import { Logo } from '@/components/Logo/Logo'
import { getCachedGlobal } from '@/lib/queries/globals'
import { getProductCategories } from '@/lib/queries/catalog'
import { copy } from '@/lib/site'
import { HeaderNav } from './Nav'

export async function Header() {
  const [data, categories] = await Promise.all([getCachedGlobal('header', 1)(), getProductCategories()])
  return (
    <header className="site-header">
      <div className="site-topbar site-wrap">
        <Link href="/" className="site-home-link" aria-label={copy.home}>
          <Logo />
        </Link>
        <HeaderNav data={data} categories={categories.map(({ title, slug }) => ({ title, slug }))} />
      </div>
    </header>
  )
}
