import { PayloadRedirects } from '@/components/PayloadRedirects'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import RichText from '@/components/RichText'
import { Breadcrumbs, Gallery, Heading, ProductCards, SiteImage } from '@/components/site/Glass'
import { getProducts, getProjectBySlug, getProjects } from '@/lib/queries/catalog'
import { getPreviewContext } from '@/lib/queries/content'
import { copy, mediaDocument, projectPath } from '@/lib/site'
import { generateMeta } from '@/utilities/generateMeta'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getProjects()).flatMap(({ slug }) => (slug ? [{ slug }] : []))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  return generateMeta({
    doc: project ? { ...project, excerpt: project.excerpt || project.scope } : null,
    path: projectPath(slug),
  })
}

export default async function Project({ params }: Props) {
  const { slug } = await params
  const [project, { draft }] = await Promise.all([getProjectBySlug(slug), getPreviewContext()])
  if (!project) return <PayloadRedirects url={`/projects/${slug}`} />
  const productIds = new Set(
    project.relatedProducts?.map((product) => (typeof product === 'object' ? product.id : product)),
  )
  const related = productIds.size
    ? (await getProducts()).filter(({ id }) => productIds.has(id))
    : []

  return (
    <article className="site-wrap site-page">
      {draft && <LivePreviewListener />}
      <Breadcrumbs
        trail={[{ title: copy.projects, href: '/projects' }, { title: project.title }]}
      />
      <header className="site-detail-hero site-glass">
        <div>
          <Heading title={project.title} description={project.excerpt || project.scope} />
          {project.location && (
            <p>
              {copy.projectLocation} · {project.location}
            </p>
          )}
          {project.year && (
            <p>
              {copy.projectYear} ·{' '}
              {new Intl.NumberFormat('fa', { useGrouping: false }).format(project.year)}
            </p>
          )}
        </div>
        {mediaDocument(project.heroImage) && (
          <div className="site-card-image">
            <SiteImage
              resource={project.heroImage}
              priority
              sizes="(max-width: 700px) 90vw, 45vw"
            />
          </div>
        )}
      </header>
      {project.content && (
        <section className="site-reading site-glass">
          <Heading title={copy.projectScope} level="h2" />
          <RichText data={project.content} enableGutter={false} />
        </section>
      )}
      <Gallery items={project.gallery} />
      {!!related.length && (
        <section className="site-section">
          <Heading title={copy.relatedProducts} level="h2" />
          <ProductCards products={related} />
        </section>
      )}
    </article>
  )
}
