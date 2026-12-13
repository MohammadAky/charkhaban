import { CMSLink } from '@/components/Link'
import { getDictionary } from '@/lib/i18n'
import type { Header } from '@/payload-types'

const labels = getDictionary('fa')

const fallback = [
  { label: labels.products, url: '/products' },
  { label: labels.services, url: '/services' },
  { label: labels.projects, url: '/projects' },
  { label: labels.articles, url: '/posts' },
  { label: labels.about, url: '/about' },
  { label: labels.contact, url: '/contact' },
]

export function NavigationLinks({ items }: { items: Header['navItems'] }) {
  const links = items?.length ? items.map(({ link }) => link) : fallback
  return links.map((link, index) => <CMSLink key={index} {...link} />)
}
