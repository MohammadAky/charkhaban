import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode, headers } from 'next/headers'
import { cache } from 'react'

export const getPreviewContext = cache(async () => {
  const { isEnabled } = await draftMode()
  if (!isEnabled) return { draft: false, user: null }
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  return { draft: Boolean(user), user }
})

export const previewContext = getPreviewContext

export async function getPageStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const pages = await payload.find({
    collection: 'pages',
    draft: false,
    locale: 'fa',
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = pages.docs
    ?.filter((doc) => {
      return doc.slug !== 'home'
    })
    .map(({ slug }) => {
      return { slug }
    })

  return params
}

export const getPageBySlug = cache(async ({ slug }: { slug: string }) => {
  const { draft, user } = await getPreviewContext()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    pagination: false,
    overrideAccess: false,
    user,
    locale: 'fa',
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})

export async function getPostStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    locale: 'fa',
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = posts.docs.map(({ slug }) => {
    return { slug }
  })

  return params
}

export const getPostBySlug = cache(async ({ slug }: { slug: string }) => {
  const { draft, user } = await getPreviewContext()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    overrideAccess: false,
    user,
    locale: 'fa',
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})


export async function getPostsIndex() {
  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    where: { _status: { equals: 'published' } },
    depth: 1,
    locale: 'fa',
    limit: 12,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      categories: true,
      heroImage: true,
      meta: true,
    },
  })

  return posts
}

export async function getPostsPage(sanitizedPageNumber: number) {
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    where: { _status: { equals: 'published' } },
    depth: 1,
    locale: 'fa',
    limit: 12,
    page: sanitizedPageNumber,
    overrideAccess: false,
  })

  return posts
}

export async function searchPosts(query?: string) {
  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'search',
    overrideAccess: false,
    depth: 1,
    locale: 'fa',
    limit: 12,
    select: {
      title: true,
      slug: true,
      categories: true,
      meta: true,
    },
    // pagination: false reduces overhead if you don't need totalDocs
    pagination: false,
    ...(query
      ? {
          where: {
            or: [
              {
                title: {
                  like: query,
                },
              },
              {
                'meta.description': {
                  like: query,
                },
              },
              {
                'meta.title': {
                  like: query,
                },
              },
              {
                slug: {
                  like: query,
                },
              },
            ],
          },
        }
      : {}),
  })

  return posts
}

export async function getPostsPaginationParams() {
  const payload = await getPayload({ config: configPromise })
  const { totalDocs } = await payload.count({ collection: 'posts', locale: 'fa', overrideAccess: false })
  return Array.from({ length: Math.ceil(totalDocs / 12) }, (_, index) => ({ pageNumber: String(index + 1) }))
}

export async function getArchivePosts(limit: number, categoryIDs?: (string | number)[]) {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'posts',
    locale: 'fa',
    depth: 1,
    limit,
    draft: false,
    overrideAccess: false,
    where: categoryIDs?.length ? { categories: { in: categoryIDs } } : undefined,
  })
  return result.docs
}
