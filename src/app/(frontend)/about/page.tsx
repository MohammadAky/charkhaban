import { draftMode } from 'next/headers'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { CatalogueAction } from '@/components/site/CatalogueAction'
import { InquiryBand, PageIntro, Photo } from '@/components/site/Primitives'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getPageBySlug } from '@/lib/queries/content'
import { getSiteSettings } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
const path = '/about'

export default async function AboutPage() {
  const [settings, page, preview] = await Promise.all([getSiteSettings(), getPageBySlug({ slug: 'about' }), draftMode()])
  return <>
    <PayloadRedirects url={path} disableNotFound />
    {preview.isEnabled && <LivePreviewListener />}
    <PageIntro title={page?.title || labels.aboutTitle} description={settings.intro || page?.meta?.description}
      trail={[{ name: labels.about, path }]} settings={settings}>
      <div className="site-actions"><CatalogueAction settings={settings} /></div>
    </PageIntro>
    <section className="site-section">
      <div className="site-container">
        <Photo media={settings.heroImage} fallback="/brand/hero.webp" alt={labels.heroImageAlt} className="site-about-photo" sizes="(max-width: 760px) 100vw, 75vw" />
      </div>
      {page?.layout && <div className="site-about-layout"><RenderBlocks blocks={page.layout} /></div>}
    </section>
    <InquiryBand />
  </>
}

export async function generateMetadata() {
  const [settings, page, preview] = await Promise.all([getSiteSettings(), getPageBySlug({ slug: 'about' }), draftMode()])
  return pageMetadata({
    title: page?.title || labels.aboutTitle, description: settings.intro || labels.siteDescription,
    meta: page?.meta, path, settings, image: settings.heroImage, noIndex: preview.isEnabled,
  })
}
