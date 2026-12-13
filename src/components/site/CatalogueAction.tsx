import { getDictionary } from '@/lib/i18n'
import type { SiteSetting } from '@/payload-types'
import { ActionLink } from './Primitives'
import { publicMedia } from './seo'

const labels = getDictionary('fa')

export function CatalogueAction({ settings }: { settings: Pick<SiteSetting, 'catalogue' | 'catalogueApproved'> }) {
  const document = settings.catalogueApproved ? publicMedia(settings.catalogue) : undefined
  if (document?.url) return <ActionLink href={document.url} variant="secondary" download>{labels.downloadCatalog}</ActionLink>
  return <ActionLink href="/contact?request=catalogue#inquiry" variant="secondary">{labels.requestCatalogue}</ActionLink>
}
