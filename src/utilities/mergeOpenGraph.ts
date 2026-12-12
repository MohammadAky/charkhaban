import type { Metadata } from 'next'
import { getDictionary } from '@/lib/i18n'

const dictionary = getDictionary('fa')
const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  locale: 'fa_IR',
  description: dictionary.siteDescription,
  siteName: dictionary.brandName,
  title: dictionary.brandName,
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => ({
  ...defaultOpenGraph,
  ...og,
})
