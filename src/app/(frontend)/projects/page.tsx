import Link from 'next/link'
import { ArrowDownLeft } from 'lucide-react'
import { Breadcrumbs, Heading, SiteImage } from '@/components/site/Glass'
import { getProjects } from '@/lib/queries/catalog'
import { copy, mediaDocument, projectPath } from '@/lib/site'
import { generateMeta } from '@/utilities/generateMeta'

export const revalidate = 600

export async function generateMetadata() {
  const projects = await getProjects({ limit: 1 })
  return generateMeta({
    doc: { title: copy.projectsTitle, excerpt: copy.projectsDescription, meta: { noIndex: !projects.length } },
    path: '/projects',
  })
}

export default async function Projects() {
  const projects = (await getProjects()).filter(({ slug }) => slug)
  return (
    <div className="site-wrap site-page">
      <Breadcrumbs trail={[{ title: copy.projects }]} />
      <Heading title={copy.projectsTitle} description={copy.projectsDescription} />
      {projects.length ? (
        <div className="site-card-grid">
          {projects.map((project) => (
            <article className="site-card site-glass" key={project.id}>
              <Link className="site-card-link" href={projectPath(project.slug || '')}>
                {mediaDocument(project.heroImage) && (
                  <div className="site-card-image">
                    <SiteImage resource={project.heroImage} sizes="(max-width: 700px) 90vw, 45vw" />
                  </div>
                )}
                <div className="site-card-content">
                  <h2>{project.title}</h2>
                  <p>{project.excerpt || project.scope}</p>
                  <span className="site-card-action">
                    {copy.learnMore}
                    <ArrowDownLeft size={20} aria-hidden />
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <p className="site-empty site-glass">{copy.projectsEmpty}</p>
      )}
    </div>
  )
}
