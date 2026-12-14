import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'
import { getPreviewContext } from './content'

const publicRead = { draft: false, overrideAccess: false, locale: 'fa', depth: 1 } as const
const published: Where = { _status: { equals: 'published' } }

export const getProductCategories = cache(async () => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'product-categories',
    ...publicRead,
    pagination: false,
    sort: 'order',
    where: published,
  })
  return docs
})

export const getProducts = cache(async (category?: number) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'products',
    ...publicRead,
    pagination: false,
    sort: 'title',
    where:
      category === undefined ? published : { and: [published, { category: { equals: category } }] },
  })
  return docs.filter(
    (product) => typeof product.category === 'object' && product.category._status === 'published',
  )
})

export const getProductCategory = cache(async (slug: string) => {
  const categories = await getProductCategories()
  return categories.find((category) => category.slug === slug)
})

export const getProduct = cache(async (category: string, slug: string) => {
  const { draft, user } = await getPreviewContext()
  const payload = await getPayload({ config })
  const categoryResult = await payload.find({
    collection: 'product-categories',
    ...publicRead,
    draft,
    user,
    limit: 1,
    where: draft
      ? { slug: { equals: category } }
      : { and: [published, { slug: { equals: category } }] },
  })
  const categoryDocument = categoryResult.docs[0]
  if (!categoryDocument) return null

  const location: Where = { slug: { equals: slug }, category: { equals: categoryDocument.id } }
  const { docs } = await payload.find({
    collection: 'products',
    ...publicRead,
    draft,
    user,
    limit: 1,
    where: draft ? location : { and: [published, location] },
  })
  return docs[0] ? { product: docs[0], category: categoryDocument } : null
})

export const getProjects = cache(async () => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'projects',
    ...publicRead,
    pagination: false,
    sort: '-publishedAt',
    where: published,
  })
  return docs
})

export const getProject = cache(async (slug: string) => {
  const { draft, user } = await getPreviewContext()
  const payload = await getPayload({ config })
  const where: Where = { slug: { equals: slug } }
  const { docs } = await payload.find({
    collection: 'projects',
    ...publicRead,
    draft,
    user,
    limit: 1,
    where: draft ? where : { and: [published, where] },
  })
  return docs[0]
})
