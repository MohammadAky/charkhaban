import type { CollectionConfig } from 'payload'
import { contentAccess, protectContent } from '@/cms/access/content'
import { titleAndSlug, publicSEO, publicVersions } from '@/cms/fields/publicContent'
import { catalogRevalidation } from '@/cms/hooks/revalidateCatalog'
import { catalogPreview } from '@/cms/utilities/catalogPreview'

const hooks = catalogRevalidation('projects')
export const Projects: CollectionConfig = {
  slug: 'projects', access: contentAccess,
  admin: { useAsTitle: 'title', preview: (data, { req }) => catalogPreview('projects', data, req), livePreview: { url: ({ data, req }) => catalogPreview('projects', data, req) } },
  fields: [...titleAndSlug,
    { name: 'customer', type: 'relationship', relationTo: 'customers' },
    { name: 'location', type: 'text', localized: true }, { name: 'year', type: 'number' },
    { name: 'scope', type: 'text', localized: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'gallery', type: 'array', fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }] },
    { name: 'content', type: 'richText', localized: true },
    { name: 'relatedProducts', type: 'relationship', relationTo: 'products', hasMany: true },
    { name: 'publishedAt', type: 'date' }, publicSEO,
  ], hooks: { beforeChange: [protectContent], afterChange: [hooks.afterChange], afterDelete: [hooks.afterDelete] }, versions: publicVersions,
}
