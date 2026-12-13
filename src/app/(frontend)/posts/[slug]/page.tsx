import { draftMode } from 'next/headers'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { ArticleCard } from '@/components/site/Cards'
import { InquiryBand, PageIntro, Photo, SectionHeading } from '@/components/site/Primitives'
import { postPath } from '@/components/site/routes'
import { pageMetadata, publicMedia, siteOrigin, StructuredData } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getSiteSettings } from '@/lib/queries/catalog'
import { getPostBySlug } from '@/lib/queries/content'
import type { Post } from '@/payload-types'

export { getPostStaticParams as generateStaticParams } from '@/lib/queries/content'

type Props = { params: Promise<{ slug: string }> }
const labels = getDictionary('fa')
const formatter = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long', timeZone: 'Asia/Tehran' })

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const path = postPath(slug)
  const [post, settings, preview] = await Promise.all([getPostBySlug({ slug }), getSiteSettings(), draftMode()])
  if (!post) return <PayloadRedirects url={`/posts/${slug}`} />
  const origin = siteOrigin(settings)
  const media = publicMedia(post.heroImage) || publicMedia(post.meta?.image)
  const related = post.relatedPosts?.filter((item): item is Post => typeof item === 'object' && item._status === 'published') ?? []
  const category = post.categories?.find((item) => typeof item === 'object')
  const date = post.publishedAt ? new Date(post.publishedAt) : undefined

  return <article>
    <PayloadRedirects url={`/posts/${slug}`} disableNotFound />
    {preview.isEnabled && <LivePreviewListener />}
    {!preview.isEnabled && <StructuredData data={{
      '@context': 'https://schema.org', '@type': 'Article',
      headline: post.title, url: new URL(path, origin).href, inLanguage: 'fa',
      publisher: { '@type': 'Organization', name: settings.organizationName || labels.brandName, '@id': `${origin}/#organization` },
      ...(post.meta?.description ? { description: post.meta.description } : {}),
      ...(media?.url ? { image: new URL(media.url, origin).href } : {}),
      ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
      ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
    }} />}
    <PageIntro title={post.title} description={post.meta?.description} settings={settings}
      eyebrow={typeof category === 'object' ? category.title : labels.articles} trail={[
        { name: labels.articles, path: '/posts' }, { name: post.title, path },
      ]}>
      {date && !Number.isNaN(date.valueOf()) && <time className="site-post-date" dateTime={post.publishedAt ?? undefined}>
        {labels.publishedAt} {formatter.format(date)}
      </time>}
    </PageIntro>
    <div className="site-section site-container">
      <Photo media={media} alt={post.title} className="site-article-photo" priority sizes="(max-width: 760px) 100vw, 75vw" />
      <RichText data={post.content} enableGutter={false} className="site-narrow site-rich-text" />
    </div>
    {!!related.length && <section className="site-section site-section--wash">
      <div className="site-container">
        <SectionHeading title={labels.relatedArticles} />
        <div className="site-grid site-grid--three">{related.map((item) => <ArticleCard key={item.id} post={item} />)}</div>
      </div>
    </section>}
    <InquiryBand />
  </article>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const [post, settings, preview] = await Promise.all([getPostBySlug({ slug }), getSiteSettings(), draftMode()])
  if (!post) return { robots: { index: false, follow: false } }
  return pageMetadata({
    title: post.title, description: labels.articlesDescription,
    path: postPath(slug), settings, meta: post.meta, image: post.heroImage, article: true, noIndex: preview.isEnabled,
  })
}
