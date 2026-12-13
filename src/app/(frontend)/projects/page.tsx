import { ProjectCard } from '@/components/site/Cards'
import { ActionLink, EmptyState, InquiryBand, PageIntro } from '@/components/site/Primitives'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getProjects, getSiteSettings } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
const path = '/projects'

export default async function ProjectsPage() {
  const [projects, settings] = await Promise.all([getProjects(), getSiteSettings()])
  return <>
    <PageIntro title={labels.projectsTitle} description={labels.projectsDescription} trail={[{ name: labels.projects, path }]} settings={settings} />
    <section className="site-section site-container">
      {projects.length > 0
        ? <div className="site-grid site-grid--three">{projects.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
        : <EmptyState description={labels.projectsEmpty}><ActionLink href="/services" variant="secondary">{labels.services}</ActionLink></EmptyState>}
    </section>
    <InquiryBand />
  </>
}

export async function generateMetadata() {
  return pageMetadata({ title: labels.projectsTitle, description: labels.projectsDescription, path, settings: await getSiteSettings() })
}
