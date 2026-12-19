import { ArrowDownLeft } from 'lucide-react'
import Link from 'next/link'
import type { Post } from '@/payload-types'
import { SiteImage } from '@/components/site/Glass'
import { copy, mediaDocument } from '@/lib/site'
import { cn } from '@/utilities/ui'

export type CardPostData = Pick<Post, 'slug' | 'categories' | 'meta' | 'title'>

export function Card({
  className,
  doc,
  showCategories,
  title,
}: {
  alignItems?: 'center'
  className?: string
  doc?: CardPostData
  relationTo?: 'posts'
  showCategories?: boolean
  title?: string
}) {
  if (!doc?.slug) return null
  const image = mediaDocument(doc.meta?.image)
  const categories = showCategories
    ? doc.categories?.flatMap((category) =>
        typeof category === 'object' && category.title ? [category.title] : [],
      )
    : undefined
  return (
    <article className={cn('site-card site-glass', className)}>
      <Link href={`/posts/${encodeURIComponent(doc.slug)}`} className="site-card-link">
        {image && (
          <div className="site-card-image">
            <SiteImage resource={image} sizes="(max-width: 700px) 90vw, 40vw" />
          </div>
        )}
        <div className="site-card-content">
          {!!categories?.length && <p className="site-kicker">{categories.join('، ')}</p>}
          <h3>{title || doc.title}</h3>
          {doc.meta?.description && <p>{doc.meta.description}</p>}
          <span className="site-card-action">
            {copy.reading}
            <ArrowDownLeft size={20} aria-hidden />
          </span>
        </div>
      </Link>
    </article>
  )
}
