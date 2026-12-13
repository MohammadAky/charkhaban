import { ChevronDown, Droplets, Factory, FlaskConical } from 'lucide-react'
import { draftMode } from 'next/headers'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { CatalogueAction } from '@/components/site/CatalogueAction'
import { ArticleCard, CategoryCard, ProcessSteps, ProductCard, ServiceCards } from '@/components/site/Cards'
import { ActionLink, InquiryBand, Photo, SectionHeading, TextLink } from '@/components/site/Primitives'
import { pageMetadata, siteOrigin, StructuredData } from '@/components/site/seo'
import { TechnicalIllustration } from '@/components/site/TechnicalIllustration'
import { getDictionary } from '@/lib/i18n'
import { getProductBySlug, getProductCategories, getProducts, getSiteSettings } from '@/lib/queries/catalog'
import { getArchivePosts, getPageBySlug } from '@/lib/queries/content'

const labels = getDictionary('fa')
const homeProducts = [
  { category: 'industrial-wastewater', slug: 'kit-pro' },
  { category: 'water-treatment', slug: 'kit-aqua' },
]
const focusAreas = [
  { icon: Droplets, label: labels.focusWater },
  { icon: Factory, label: labels.focusWastewater },
  { icon: FlaskConical, label: labels.focusEngineering },
]

export default async function HomePage() {
  const [settings, featured, posts, { isEnabled }, categories, products] = await Promise.all([
    getSiteSettings(),
    Promise.all(homeProducts.map(getProductBySlug)),
    getArchivePosts(3),
    draftMode(),
    getProductCategories(),
    getProducts(),
  ])
  const title = settings.heroTitle || labels.heroTitle
  const description = settings.heroDescription || labels.heroDescription
  const organization = settings.organizationName || labels.brandName
  const origin = siteOrigin(settings)
  const families = featured.filter((product) => product !== null)
  const faq = settings.faq ?? []

  return <div className="site-home">
    <PayloadRedirects url="/" disableNotFound />
    {isEnabled && <LivePreviewListener />}
    <StructuredData data={{
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization', '@id': `${origin}/#organization`, name: organization, url: origin,
          logo: `${origin}/brand/logo.png`,
          ...(settings.phone ? { telephone: settings.phone } : {}),
          ...(settings.email ? { email: settings.email } : {}),
          ...(settings.address ? { address: settings.address } : {}),
        },
        {
          '@type': 'WebSite', '@id': `${origin}/#website`, url: origin, name: organization,
          inLanguage: 'fa', publisher: { '@id': `${origin}/#organization` },
        },
      ],
    }} />

    <section className="site-hero">
      <div className="site-container site-hero-grid">
        <div className="site-hero-copy">
          <p className="site-eyebrow">{labels.heroEyebrow}</p>
          <h1>{title}</h1>
          <p className="site-hero-description">{description}</p>
          <div className="site-hero-actions">
            <ActionLink href="/products">{labels.solutions}</ActionLink>
            <ActionLink href="/contact#inquiry" variant="secondary">{labels.inquiry}</ActionLink>
          </div>
        </div>
        <figure className="site-hero-figure">
          <Photo media={settings.heroImage} fallback="/brand/hero.webp" alt={labels.heroImageAlt} sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1200px) 50vw, 600px" priority />
          <figcaption><Droplets size={18} aria-hidden />{labels.heroImageCaption}</figcaption>
        </figure>
      </div>
    </section>

    <div className="site-focus"><ul className="site-container">
      {focusAreas.map(({ icon: Icon, label }) => <li key={label}><Icon size={23} strokeWidth={1.65} aria-hidden /><span>{label}</span></li>)}
    </ul></div>

    {!!categories.length && <section id="catalog-discovery" className="site-section site-container site-discovery">
      <div className="site-discovery-heading">
        <div><p className="site-eyebrow">{labels.catalogUI.selectionEyebrow}</p>
          <SectionHeading title={labels.catalogUI.selectionTitle} description={labels.catalogUI.selectionDescription} />
        </div>
        <TextLink href="/products"><span className="site-live-count">{new Intl.NumberFormat('fa-IR').format(products.length)}</span> {labels.catalogUI.productCount}</TextLink>
      </div>
      <div className="site-grid site-grid--four">
        {categories.map(category => {
          const members = products.filter(product => (typeof product.category === 'object' ? product.category?.id : product.category) === category.id)
          return <CategoryCard key={category.id} category={category} count={members.length} samples={members.slice(0, 2).map(product => product.title)} />
        })}
      </div>
    </section>}

    <section className="site-section site-container">
      <p className="site-eyebrow">{labels.catalogUI.featuredEyebrow}</p>
      <SectionHeading title={labels.solutions} description={labels.productsDescription} action={<TextLink href="/products">{labels.allProducts}</TextLink>} />
      {families.length > 0 && <div className="site-grid site-grid--two">{families.map((product) => <ProductCard key={product.id} product={product} featured />)}</div>}
    </section>

    {!!settings.services?.length && <section className="site-section site-section--wash site-capabilities">
      <div className="site-container site-capabilities-grid">
        <div className="site-capabilities-intro">
          <p className="site-eyebrow">{labels.catalogUI.servicesEyebrow}</p>
          <h2>{labels.catalogUI.servicesLead}</h2>
          <p>{labels.servicesDescription}</p>
          <TextLink href="/services">{labels.services}</TextLink>
          <div className="site-capabilities-art"><TechnicalIllustration category="industrial-wastewater" compact /></div>
        </div>
        <ServiceCards services={settings.services} editorial />
      </div>
    </section>}

    {!!settings.processSteps?.length && <section className="site-section site-container">
      <SectionHeading title={labels.processEyebrow} />
      <ProcessSteps steps={settings.processSteps} />
    </section>}

    {settings.intro && <section className="site-section site-section--wash">
      <div className="site-container site-intro-split">
        <div><p className="site-eyebrow">{labels.aboutEyebrow}</p><h2>{labels.aboutTitle}</h2></div>
        <div><p>{settings.intro}</p><div className="site-actions">
          <TextLink href="/about">{labels.learnMore}</TextLink>
          <CatalogueAction settings={settings} />
        </div></div>
      </div>
    </section>}

    {!!posts.length && <section className="site-section site-container site-home-articles">
      <SectionHeading title={labels.articles} action={<TextLink href="/posts">{labels.allArticles}</TextLink>} />
      <div className="site-grid site-grid--adaptive">{posts.map((post) => <ArticleCard key={post.id} post={post} />)}</div>
    </section>}

    {faq.length > 0 && <section className="site-section site-section--wash">
      <div className="site-container site-faq">
        <div><h2>{labels.faqTitle}</h2><TextLink href="/contact#inquiry">{labels.contact}</TextLink></div>
        <div className="site-accordion">{faq.map((item) => <details key={item.id ?? item.question}>
          <summary>{item.question}<ChevronDown size={18} aria-hidden /></summary>
          <p>{item.answer}</p>
        </details>)}</div>
      </div>
      <StructuredData data={{
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: faq.map(({ question, answer }) => ({
          '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      }} />
    </section>}

    <InquiryBand />
  </div>
}

export async function generateMetadata() {
  const [settings, page, preview] = await Promise.all([getSiteSettings(), getPageBySlug({ slug: 'home' }), draftMode()])
  return pageMetadata({
    title: settings.heroTitle || labels.heroTitle,
    description: settings.heroDescription || labels.siteDescription,
    path: '/',
    settings,
    meta: page?.meta,
    image: settings.heroImage,
    noIndex: preview.isEnabled,
  })
}
