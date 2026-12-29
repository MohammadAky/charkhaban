import Link from 'next/link'
import { ArrowDownLeft, ArrowLeft, Plus } from 'lucide-react'
import { draftMode } from 'next/headers'
import { CategoryCard } from '@/components/site/Cards'
import { CatalogueAction } from '@/components/site/CatalogueAction'
import { Action, Heading, ProductCards, SiteImage, StructuredData } from '@/components/site/Glass'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { copy, mediaDocument } from '@/lib/site'
import { getProductCategories, getProducts } from '@/lib/queries/catalog'
import { getPageBySlug, getPostsIndex } from '@/lib/queries/content'
import { getCachedGlobal } from '@/lib/queries/globals'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'

export async function generateMetadata() {
  const [page, settings] = await Promise.all([getPageBySlug({ slug: 'home' }), getCachedGlobal('site-settings', 1)()])
  const meta = page?.meta
  const title = meta?.title?.trim()
  const useDefault = !title || title === copy.brandName || title === `${copy.brandName} | ${copy.brandName}`
  return generateMeta({
    doc: {
      title: settings.heroTitle || copy.heroTitle,
      excerpt: settings.heroDescription || copy.heroDescription,
      meta: { ...meta, title: useDefault ? undefined : title },
    },
    settings,
    path: '/',
  })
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

  const withPhotos = products.filter((product) => mediaDocument(product.heroImage))
  const featured = [
    ...withPhotos.filter(({ slug }) => slug === 'kit-pro' || slug === 'kit-aqua'),
    ...withPhotos.filter(({ slug }) => slug !== 'kit-pro' && slug !== 'kit-aqua'),
  ].slice(0, 4)

  return (
    <div className="site-home">
      {!draft.isEnabled && !page?.meta?.noIndex && <StructuredData
        data={{
          '@graph': [
            {
              '@type': 'Organization',
              '@id': new URL('/#organization', getServerSideURL()).href,
              name: settings.organizationName || copy.brandName,
              url: getServerSideURL(),
              logo: new URL('/brand/logo-transparent.png', getServerSideURL()).href,
            },
            {
              '@type': 'WebSite',
              name: settings.organizationName || copy.brandName,
              url: getServerSideURL(),
              inLanguage: 'fa-IR',
              publisher: { '@id': new URL('/#organization', getServerSideURL()).href },
            },
          ],
        }}
      />}
      {draft.isEnabled && <LivePreviewListener />}
      <section className="site-hero">
        <div className="site-hero-image">
          <SiteImage
            resource={settings.heroImage}
            fallback="/brand/water-surface.webp"
            fallbackAlt={copy.waterSurfaceAlt}
            priority
            sizes="100vw"
          />
        </div>
        <div className="site-wrap site-hero-copy">
          <Heading
            title={settings.heroTitle || copy.heroTitle}
            description={settings.heroDescription || copy.heroDescription}
          />
          <div className="site-actions">
            <Action href="/contact#inquiry" primary>
              {copy.inquiry}
            </Action>
            <Action href="/products">{copy.allProducts}</Action>
          </div>
        </div>
      </section>
      <div className="site-wrap">
        {!!categories.length && (
          <nav id="catalog-discovery" className="site-glass" aria-label={copy.catalogUI.catalogNavigation}>
            {categories.map((category) => <CategoryCard key={category.id} category={category} />)}
          </nav>
        )}
        <section className="site-section site-home-products">
          <div className="site-section-top">
            <Heading level="h2" title={copy.solutions} />
            <Link className="site-text-link" href="/products">
              {copy.allProducts}
              <ArrowLeft size={17} aria-hidden />
            </Link>
          </div>
          <ProductCards products={featured.length ? featured : products.slice(0, 4)} compact />
        </section>
        {!!settings.services?.length && (
          <section className="site-section site-home-services">
            <div className="site-service-photo">
              <SiteImage
                fallback="/brand/hero.webp"
                fallbackAlt={copy.heroImageAlt}
                sizes="(max-width: 760px) 94vw, 600px"
              />
            </div>
            <div>
              <div className="site-section-top">
                <Heading level="h2" title={copy.servicesTitle} />
                <Link href="/services" className="site-text-link">
                  {copy.services}
                  <ArrowLeft size={17} aria-hidden />
                </Link>
              </div>
              {settings.services.map((service, index) => (
                <details key={service.id || service.title} name="services" open={index === 0}>
                  <summary>{service.title}<Plus size={19} aria-hidden /></summary>
                  <p>{service.description}</p>
                </details>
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
                    {mediaDocument(post.heroImage) && (
                      <div className="site-card-image">
                        <SiteImage resource={post.heroImage} sizes="(max-width: 700px) 92vw, 280px" />
                      </div>
                    )}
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
        {(!!page?.layout?.length || !!settings.faq?.length) && (
          <div className="site-section site-home-info">
            {!!page?.layout?.length && (
              <section className="site-home-content">
                <Heading level="h2" title={copy.about} />
                <RenderBlocks blocks={page.layout} />
                <Link className="site-text-link" href="/about">
                  {copy.learnMore}
                  <ArrowLeft size={17} aria-hidden />
                </Link>
              </section>
            )}
            {!!settings.faq?.length && (
              <section className="site-faq">
                <Heading level="h2" title={copy.faqTitle} />
                <div>
                  {settings.faq.map(({ id, question, answer }) => (
                    <details key={id || question}>
                      <summary>{question}</summary>
                      <p>{answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
        <section className="site-section site-contact-band site-glass">
          <Heading level="h2" title={copy.ctaTitle} description={copy.ctaDescription} />
          <div className="site-actions">
            <Action href="/contact" primary>
              {copy.contact}
            </Action>
            <CatalogueAction settings={settings} />
          </div>
        </section>
      </div>
    </div>
  )
}
