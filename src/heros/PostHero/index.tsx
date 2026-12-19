import type { Post } from '@/payload-types'
import { Heading, SiteImage } from '@/components/site/Glass'
import { copy, mediaDocument } from '@/lib/site'
import { formatAuthors } from '@/utilities/formatAuthors'

export function PostHero({ post }: { post: Post }) {
  const { categories, heroImage, populatedAuthors, publishedAt, title, meta } = post
  const topics = categories?.flatMap((category) =>
    typeof category === 'object' && category.title ? [category.title] : [],
  )
  const authors = populatedAuthors?.length ? formatAuthors(populatedAuthors) : null
  return (
    <header className="site-detail-hero site-glass">
      <div>
        <Heading
          title={title}
          description={meta?.description}
          eyebrow={topics?.join('، ') || copy.articles}
        />
        {authors && (
          <p>
            {copy.author} · {authors}
          </p>
        )}
        {publishedAt && (
          <p>
            {copy.publishedAt} ·{' '}
            <time dateTime={publishedAt}>
              {new Intl.DateTimeFormat('fa-IR', {
                dateStyle: 'long',
                timeZone: 'Asia/Tehran',
              }).format(new Date(publishedAt))}
            </time>
          </p>
        )}
      </div>
      {mediaDocument(heroImage) && (
        <div className="site-card-image">
          <SiteImage resource={heroImage} priority sizes="(max-width: 700px) 90vw, 45vw" />
        </div>
      )}
    </header>
  )
}
