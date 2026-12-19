import Link from 'next/link'
import { ArrowDownLeft, ArrowLeft } from 'lucide-react'
import { draftMode } from 'next/headers'
import { CategoryCard } from '@/components/site/Cards'
import { CatalogueAction } from '@/components/site/CatalogueAction'
import { Action, Heading, ProductCards, SiteImage, StructuredData } from '@/components/site/Glass'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { copy } from '@/lib/site'
import { getProductCategories, getProducts } from '@/lib/queries/catalog'
import { getPageBySlug, getPostsIndex } from '@/lib/queries/content'
import { getCachedGlobal } from '@/lib/queries/globals'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'

export async function generateMetadata() {
  const page = await getPageBySlug({ slug: 'home' })
  return generateMeta({ doc: page || { title: copy.brandName }, path: '/' })
}

export default async function Home() {
  const [settings, products, categories, posts, page, draft] = await Promise.all([
    getCachedGlobal('site-settings', 1)(),
    getProducts(),
    getProductCategories(),
    getPostsIndex(),
    getPageBySlug({ slug: 'home' }),
    draftMode(),
  ])

  return (
    <div className="site-wrap">
      <StructuredData
        data={{
          '@type': 'Organization',
          name: settings.organizationName || copy.brandName,
          url: getServerSideURL(),
          logo: new URL('/brand/logo.png', getServerSideURL()).href,
        }}
      />
      {draft.isEnabled && <LivePreviewListener />}
      <section className="site-hero">
        <div className="site-hero-image">
          <SiteImage
            resource={settings.heroImage}
            fallback="/brand/hero.webp"
            fallbackAlt={copy.heroImageAlt}
            priority
            sizes="(max-width: 1230px) 96vw, 1180px"
          />
        </div>
        <div className="site-hero-copy">
          <Heading
            title={settings.heroTitle || copy.heroTitle}
            eyebrow={copy.heroEyebrow}
            description={settings.heroDescription || copy.heroDescription}
          />
          <div className="site-actions">
            <Action href="/products" primary>
              {copy.products}
            </Action>
            <Action href="/contact">{copy.contact}</Action>
          </div>
        </div>
      </section>
      <section className="site-section">
        <div className="site-section-top">
          <Heading level="h2" title={copy.solutions} description={copy.productsDescription} />
          <Link className="site-text-link" href="/products">
            {copy.allProducts}
            <ArrowLeft size={17} aria-hidden />
          </Link>
        </div>
        <ProductCards products={products.slice(0, 2)} />
      </section>
      {!!categories.length && (
        <section id="catalog-discovery" className="site-section">
          <div className="site-section-top">
            <Heading level="h2" title={copy.catalogUI.catalogNavigation} />
          </div>
          <div className="site-card-grid">
            {categories.map((category) => <CategoryCard key={category.id} category={category} />)}
          </div>
        </section>
      )}
      {!!settings.services?.length && (
        <section className="site-section site-services site-glass">
          <Heading level="h2" title={copy.servicesTitle} description={copy.servicesDescription} />
          <div className="site-service-list">
            {settings.services.map((service) => (
              <div key={service.id || service.title}>
                <ArrowDownLeft size={21} aria-hidden />
                <div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {!!settings.processSteps?.length && (
        <section className="site-section">
          <div className="site-section-top">
            <Heading level="h2" title={copy.processEyebrow} />
          </div>
          <ol className="site-process site-glass">
            {settings.processSteps.map(({ id, title, description }, index) => (
              <li key={id || title}>
                <span aria-hidden>{new Intl.NumberFormat('fa').format(index + 1)}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      {!!posts.docs.length && (
        <section className="site-section site-home-articles">
          <div className="site-section-top">
            <Heading level="h2" title={copy.articlesTitle} />
            <Link className="site-text-link" href="/posts">
              {copy.allArticles}
              <ArrowLeft size={17} aria-hidden />
            </Link>
          </div>
          <div className="site-card-grid site-grid">
            {posts.docs.slice(0, 2).map((post) => (
              <article className="site-card site-glass site-article-card" key={post.id}>
                <Link
                  className="site-card-link"
                  href={`/posts/${encodeURIComponent(post.slug || '')}`}
                >
                  <div className="site-card-content">
                    <h3>{post.title}</h3>
                    <span className="site-card-action">
                      {copy.reading}
                      <ArrowDownLeft size={20} aria-hidden />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
      {page?.layout && (
        <section className="site-section site-home-content">
          <RenderBlocks blocks={page.layout} />
        </section>
      )}
      {!!settings.faq?.length && (
        <section className="site-section site-faq">
          <Heading level="h2" title={copy.faqTitle} />
          <div>
            {settings.faq.map(({ id, question, answer }) => (
              <details className="site-glass" key={id || question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
      <section className="site-section site-contact-band site-glass">
        <Heading level="h2" title={copy.ctaTitle} />
        <div className="site-actions">
          <Action href="/contact" primary>
            {copy.contact}
          </Action>
          <CatalogueAction settings={settings} />
        </div>
      </section>
    </div>
  )
}
