import { draftMode } from 'next/headers'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { ProcessSteps, ServiceCards } from '@/components/site/Cards'
import { InquiryBand, PageIntro, SectionHeading } from '@/components/site/Primitives'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getPageBySlug } from '@/lib/queries/content'
import { getSiteSettings } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
const path = '/services'

export default async function ServicesPage() {
  const [settings, page, preview] = await Promise.all([getSiteSettings(), getPageBySlug({ slug: 'services' }), draftMode()])
  return <>
    <PayloadRedirects url={path} disableNotFound />
    {preview.isEnabled && <LivePreviewListener />}
    <PageIntro title={page?.title || labels.servicesTitle} description={page?.meta?.description || labels.servicesDescription}
      trail={[{ name: labels.services, path }]} settings={settings} />
    {!!settings.services?.length
      ? <section className="site-container site-section"><ServiceCards services={settings.services} /></section>
      : page?.layout && <RenderBlocks blocks={page.layout} />}
    {!!settings.processSteps?.length && <section className="site-section site-section--wash">
      <div className="site-container">
        <SectionHeading title={labels.processEyebrow} />
        <ProcessSteps steps={settings.processSteps} />
      </div>
    </section>}
    <InquiryBand />
  </>
}

export async function generateMetadata() {
  const [settings, page, preview] = await Promise.all([getSiteSettings(), getPageBySlug({ slug: 'services' }), draftMode()])
  return pageMetadata({
    title: page?.title || labels.servicesTitle, description: labels.servicesDescription,
    meta: page?.meta, path, settings, noIndex: preview.isEnabled,
  })
}
