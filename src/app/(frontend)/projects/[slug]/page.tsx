import { draftMode } from 'next/headers'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { RelatedProducts } from '@/components/site/Cards'
import { Gallery, InquiryBand, PageIntro, Photo, SectionHeading } from '@/components/site/Primitives'
import { projectPath } from '@/components/site/routes'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getProjectBySlug, getSiteSettings } from '@/lib/queries/catalog'

export { getProjectStaticParams as generateStaticParams } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
type Props = { params: Promise<{ slug: string }> }

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const [project, settings, preview] = await Promise.all([getProjectBySlug(slug), getSiteSettings(), draftMode()])
  if (!project) return <PayloadRedirects url={`/projects/${slug}`} />
  return <article>
    <PayloadRedirects url={`/projects/${slug}`} disableNotFound />
    {preview.isEnabled && <LivePreviewListener />}
    <PageIntro title={project.title} description={project.excerpt} settings={settings} trail={[
      { name: labels.projects, path: '/projects' }, { name: project.title, path: projectPath(slug) },
    ]}>
      {(project.location || project.year) && <dl className="site-detail-facts">
        {project.location && <div><dt>{labels.projectLocation}</dt><dd>{project.location}</dd></div>}
        {project.year && <div><dt>{labels.projectYear}</dt><dd>{new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(project.year)}</dd></div>}
      </dl>}
    </PageIntro>
    <div className="site-container site-section">
      <Photo media={project.heroImage} alt={project.title} className="site-article-photo" sizes="(max-width: 760px) 100vw, 75vw" />
      {(project.scope || project.content) && <section className="site-narrow">
        <SectionHeading title={labels.projectScope} />
        {project.scope && <p className="site-paragraph">{project.scope}</p>}
        {project.content && <RichText data={project.content} className="site-rich-text" enableGutter={false} />}
      </section>}
    </div>
    <Gallery images={project.gallery} />
    <RelatedProducts items={project.relatedProducts} />
    <InquiryBand />
  </article>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const [project, settings, preview] = await Promise.all([getProjectBySlug(slug), getSiteSettings(), draftMode()])
  if (!project) return { robots: { index: false, follow: false } }
  return pageMetadata({
    title: project.title, description: project.excerpt || project.scope || labels.projectsDescription,
    path: projectPath(slug), settings, meta: project.meta, image: project.heroImage, noIndex: preview.isEnabled,
  })
}
