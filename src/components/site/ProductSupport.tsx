import { CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import { getDictionary } from '@/lib/i18n'
import type { Product, SiteSetting } from '@/payload-types'
import { CatalogueAction } from './CatalogueAction'
import { ActionLink } from './Primitives'

const labels = getDictionary('fa')

export function ProductInquiryPanel({ product, settings }: { product: Product; settings: SiteSetting }) {
  const t = labels.catalogUI
  return <aside className="site-product-inquiry">
    <p className="site-eyebrow">{t.selectionEyebrow}</p>
    <h2>{t.quickInquiryTitle}</h2>
    <p>{t.quickInquiryDescription}</p>
    <ActionLink href={`/contact?product=${product.id}#inquiry`}>{labels.inquiryForProduct}</ActionLink>
    {settings.phone && <Link className="site-text-link" href={`tel:${settings.phone}`}>{settings.phone}</Link>}
    <h3>{t.inquiryChecklistTitle}</h3>
    <ul>{t.inquiryChecklist.map((item) => <li key={item}><CheckCircle2 size={17} strokeWidth={1.8} aria-hidden />{item}</li>)}</ul>
    <p>{t.inquiryNote}</p>
    <CatalogueAction settings={settings} />
  </aside>
}

export function ProductSectionNav({ items }: { items: { id: string; label: string }[] }) {
  if (!items.length) return null
  return <nav className="site-product-nav" aria-label={labels.catalogUI.onThisPage}>
    {items.map((item) => <a key={item.id} href={`#${item.id}`}>{item.label}</a>)}
  </nav>
}
