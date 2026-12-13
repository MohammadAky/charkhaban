import Link from 'next/link'
import { Logo } from '@/components/Logo/Logo'
import { NavigationLinks } from '@/components/site/Navigation'
import { TextLink } from '@/components/site/Primitives'
import { publicMedia } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getCachedGlobal } from '@/lib/queries/globals'
import type { SiteSetting } from '@/payload-types'

const labels = getDictionary('fa')

export async function Footer({ settings }: { settings: SiteSetting }) {
  const data = await getCachedGlobal('footer', 1)()
  const catalogue = settings.catalogueApproved ? publicMedia(settings.catalogue) : undefined
  return <footer className="site-footer">
    <div className="site-container">
      <div className="site-footer-grid">
        <div><Link href="/" aria-label={labels.brandName}><Logo /></Link><p>{labels.footerDescription}</p></div>
        <div>
          <h2>{labels.quickLinks}</h2>
          <nav aria-label={labels.quickLinks}><NavigationLinks items={data?.navItems} /></nav>
        </div>
        <div>
          <h2>{labels.contactInfo}</h2>
          {settings.phone && <p><a dir="ltr" href={`tel:${settings.phone}`}>{settings.phone}</a></p>}
          {settings.email && <p><a dir="ltr" href={`mailto:${settings.email}`}>{settings.email}</a></p>}
          {settings.address && <p>{settings.address}</p>}
          <TextLink href="/contact#inquiry">{labels.inquiry}</TextLink>
          {catalogue?.url && <p><a href={catalogue.url} download>{labels.downloadCatalog}</a></p>}
        </div>
      </div>
      <div className="site-footer-base"><span>{labels.footerCopyright}</span><bdi lang="en">CHARKHABAN</bdi></div>
    </div>
  </footer>
}
