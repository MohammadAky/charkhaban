import Link from 'next/link'
import { Breadcrumbs, Heading } from '@/components/site/Glass'
import { copy } from '@/lib/site'
import { generateMeta } from '@/utilities/generateMeta'

export function generateMetadata() {
  return generateMeta({
    doc: { title: copy.privacy.title, excerpt: copy.privacy.description },
    path: '/privacy',
  })
}

export default function PrivacyPage() {
  const { title, description, sections } = copy.privacy

  return (
    <div className="site-wrap site-page">
      <Breadcrumbs trail={[{ title }]} />
      <Heading title={title} description={description} />
      <article className="site-reading site-glass site-privacy">
        {sections.map((section) => (
          <section key={section.title}>
            <Heading title={section.title} level="h2" />
            <p>{section.body}</p>
          </section>
        ))}
        <p><Link href="/contact">{copy.contact}</Link></p>
      </article>
    </div>
  )
}
