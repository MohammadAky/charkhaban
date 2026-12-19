import { getDictionary } from '@/lib/i18n'
import type { SiteSetting } from '@/payload-types'
import { ArrowDownToLine } from 'lucide-react'
import { Action } from './Glass'
import { publicMedia } from './seo'

const labels = getDictionary('fa')

export function CatalogueAction({ settings }: { settings: Pick<SiteSetting, 'catalogue' | 'catalogueApproved'> }) {
  const document = settings.catalogueApproved ? publicMedia(settings.catalogue) : undefined
  if (document?.url) {
    return <a className="site-action site-glass" href={document.url} download>
      {labels.downloadCatalog}
      <ArrowDownToLine size={17} aria-hidden />
    </a>
  }
  return <Action href="/contact?request=catalogue#inquiry">{labels.requestCatalogue}</Action>
}
