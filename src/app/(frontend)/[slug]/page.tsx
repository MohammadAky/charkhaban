import { draftMode } from 'next/headers'
import { CMSLink } from '@/components/Link'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Breadcrumbs, Photo } from '@/components/site/Primitives'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getSiteSettings } from '@/lib/queries/catalog'
import { getPageBySlug, getPageStaticParams } from '@/lib/queries/content'

const labels = getDictionary('fa')
const fixedRoutes = new Set(['about', 'contact', 'posts', 'products', 'projects', 'search', 'services'])
type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getPageStaticParams()).filter(({ slug }) => !fixedRoutes.has(slug))
}

export default async function CMSPage({ params }: Props) {
  const { slug } = await params
  const path = `/${encodeURIComponent(slug)}`
  const [page, settings, preview] = await Promise.all([getPageBySlug({ slug }), getSiteSettings(), draftMode()])
  if (!page || slug === 'home') return <PayloadRedirects url={`/${slug}`} />
  const { hero } = page
  const richText = hero.type !== 'none' ? hero.richText : undefined
  const hasHeading = richText?.root.children.some((node) => node.type === 'heading' && node.tag === 'h1')
  return <article>
    <PayloadRedirects url={`/${slug}`} disableNotFound />
    {preview.isEnabled && <LivePreviewListener />}
    <section className="site-page-intro">
      <div className="site-container">
        <Breadcrumbs trail={[{ name: page.title, path }]} settings={settings} />
        {!hasHeading && <h1>{page.title}</h1>}
        {richText && <RichText data={richText} enableGutter={false} className="site-custom-hero-copy" />}
        {hero.type !== 'none' && !!hero.links?.length && <div className="site-actions">
          {hero.links.map(({ id, link }, index) => <CMSLink key={id ?? index} {...link} />)}
        </div>}
        {(hero.type === 'mediumImpact' || hero.type === 'highImpact') &&
          <Photo media={hero.media} sizes="(max-width: 760px) 100vw, 75vw" className="site-about-photo" />}
      </div>
    </section>
    <div className="site-section"><RenderBlocks blocks={page.layout} /></div>
  </article>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const [page, settings, preview] = await Promise.all([getPageBySlug({ slug }), getSiteSettings(), draftMode()])
  if (!page || slug === 'home') return { robots: { index: false, follow: false } }
  return pageMetadata({
    title: page.title, description: labels.siteDescription,
    path: `/${encodeURIComponent(slug)}`, settings, meta: page.meta, image: page.hero.media, noIndex: preview.isEnabled,
  })
}
