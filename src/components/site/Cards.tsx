import { ArrowLeft, ArrowUpLeft, BookOpen, Droplets, Factory, FlaskConical, Layers } from 'lucide-react'
import Link from 'next/link'
import type { Post, Product, ProductCategory, Project, SiteSetting } from '@/payload-types'
import { getDictionary } from '@/lib/i18n'
import { Photo, SectionHeading, TextLink } from './Primitives'
import { linkedProductPath, postPath, productCategoryPath, projectPath } from './routes'
import { TechnicalIllustration } from './TechnicalIllustration'

const labels = getDictionary('fa')
const numbers = new Intl.NumberFormat('fa-IR')
const categoryIcons = { 'industrial-wastewater': Factory, 'wastewater-treatment': Factory, 'water-treatment': Droplets, 'treatment-chemicals': FlaskConical }
const familyArt: Record<string, string> = { 'kit-pro': '/brand/kit-pro.webp', 'kit-aqua': '/brand/kit-aqua.webp' }

export function ProductCard({ product, featured = false }: { product: Product; featured?: boolean }) {
  const href = linkedProductPath(product)
  if (!href) return null
  const category = typeof product.category === 'object' ? product.category : undefined
  return <article className={featured ? 'site-card site-card--featured' : 'site-card site-product-card'}>
    {product.heroImage || familyArt[product.slug]
      ? <Photo
        media={product.heroImage}
        fallback={familyArt[product.slug]}
        alt={product.title}
        sizes={featured ? '(max-width: 700px) 100vw, 50vw' : '(max-width: 700px) 100vw, 33vw'}
      />
      : <TechnicalIllustration compact category={category?.slug ?? ''} />}
    <div className="site-card-body">
      {category?.title && <p className="site-card-category">{category.title}</p>}
      <h3><Link href={href}>{product.title}</Link></h3>
      {product.excerpt && <p>{product.excerpt}</p>}
      <TextLink href={href}>{labels.viewProduct}<span className="sr-only"> {product.title}</span></TextLink>
    </div>
  </article>
}

export function CategoryCard({ category, count, samples }: { category: ProductCategory; count?: number; samples?: string[] }) {
  const Icon = categoryIcons[category.slug as keyof typeof categoryIcons] || Layers
  return <Link className="site-category-card site-reading site-glass" href={productCategoryPath(category.slug)}>
    <div className="site-category-top"><span className="site-icon"><Icon size={23} strokeWidth={1.6} aria-hidden /></span><ArrowUpLeft className="site-category-arrow" size={23} aria-hidden /></div>
    <h3>{category.title}</h3>
    {typeof count === 'number' && <p className="site-category-count">{numbers.format(count)} {labels.catalogUI.categoryCount}</p>}
    {(category.excerpt || category.description) && <p>{category.excerpt || category.description}</p>}
    {!!samples?.length && <ul className="site-category-samples">
      {samples.slice(0, 2).map((sample, index) => <li key={`${index}-${sample}`}>{sample}</li>)}
    </ul>}
  </Link>
}

type ArticleSummary = Pick<Post, 'id' | 'title' | 'slug' | 'meta'> & Partial<Pick<Post, 'heroImage' | 'publishedAt' | 'categories'>>

export function ArticleCard({ post }: { post: ArticleSummary }) {
  if (!post.slug) return null
  const href = postPath(post.slug)
  const category = post.categories?.find((item) => typeof item === 'object')
  return <article className="site-card site-article-card">
    {post.heroImage || post.meta?.image
      ? <Photo media={post.heroImage || post.meta?.image} sizes="(max-width: 700px) 100vw, 33vw" />
      : <div className="site-article-illustration"><BookOpen strokeWidth={1.35} size={36} aria-hidden /></div>}
    <div className="site-card-body">
      {typeof category === 'object' && category.title && <p className="site-card-category">{category.title}</p>}
      <h3><Link href={href}>{post.title}</Link></h3>
      {post.meta?.description && <p>{post.meta.description}</p>}
      <TextLink href={href}>{labels.reading}<span className="sr-only"> {post.title}</span></TextLink>
    </div>
  </article>
}

export function ProjectCard({ project }: { project: Project }) {
  const href = projectPath(project.slug)
  return <article className="site-card">
    {project.heroImage && <Photo media={project.heroImage} sizes="(max-width: 700px) 100vw, 33vw" />}
    <div className="site-card-body">
      {project.location && <p className="site-card-category">{project.location}</p>}
      <h3><Link href={href}>{project.title}</Link></h3>
      {project.excerpt && <p>{project.excerpt}</p>}
      <TextLink href={href}>{labels.viewProject}<span className="sr-only"> {project.title}</span></TextLink>
    </div>
  </article>
}

export function RelatedProducts({ items }: { items: Product['relatedProducts'] }) {
  const products = items?.filter((item): item is Product => typeof item === 'object' && item._status === 'published' && !!linkedProductPath(item)) ?? []
  if (!products.length) return null
  return <section className="site-section site-container">
    <SectionHeading title={labels.relatedProducts} description={labels.catalogUI.relatedDescription} />
    <div className="site-grid site-grid--adaptive">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
  </section>
}

const serviceIcons = [FlaskConical, Layers, Factory, Droplets]

export function ServiceCards({ services, editorial = false }: { services: NonNullable<SiteSetting['services']>; editorial?: boolean }) {
  if (editorial) return <div className="site-services-editorial">{services.map((service, index) => {
    const Icon = serviceIcons[index % serviceIcons.length]
    return <article key={service.id ?? service.title} className="site-service-row">
      <span className="site-service-number">{new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2 }).format(index + 1)}</span>
      <span className="site-icon"><Icon size={24} strokeWidth={1.6} aria-hidden /></span>
      <h3>{service.title}</h3><p>{service.description}</p>
    </article>
  })}</div>
  return <div className="site-grid site-grid--four">{services.map((service, index) => {
    const Icon = serviceIcons[index % serviceIcons.length]
    return <article key={service.id ?? service.title} className="site-service-card">
      <span className="site-icon"><Icon size={24} strokeWidth={1.6} aria-hidden /></span>
      <h3>{service.title}</h3><p>{service.description}</p>
    </article>
  })}</div>
}

export function ProcessSteps({ steps }: { steps: NonNullable<SiteSetting['processSteps']> }) {
  return <ol className="site-grid site-grid--four site-process-list">
    {steps.map((step, index) => <li key={step.id ?? step.title}>
      <div className="site-step-top"><span>{new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2 }).format(index + 1)}</span>
        {index < steps.length - 1 && <ArrowLeft size={17} aria-hidden />}</div>
      <h3>{step.title}</h3><p>{step.description}</p>
    </li>)}
  </ol>
}
