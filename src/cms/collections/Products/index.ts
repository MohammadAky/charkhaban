import type { CollectionConfig } from 'payload'
import { contentAccess, protectContent } from '@/cms/access/content'
import { titleAndSlug, publicSEO, publicVersions } from '@/cms/fields/publicContent'
import { catalogRevalidation } from '@/cms/hooks/revalidateCatalog'
import { catalogPreview } from '@/cms/utilities/catalogPreview'

const hooks = catalogRevalidation('products')
export const Products: CollectionConfig = {
  slug: 'products', access: contentAccess,
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', '_status'], preview: (data, { req }) => catalogPreview('products', data, req), livePreview: { url: ({ data, req }) => catalogPreview('products', data, req) } },
  fields: [
    ...titleAndSlug,
    { name: 'category', type: 'relationship', relationTo: 'product-categories', required: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'content', type: 'richText', localized: true },
    { name: 'gallery', type: 'array', fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }] },
    { name: 'specifications', type: 'array', localized: true, fields: [
      { name: 'label', type: 'text', required: true }, { name: 'value', type: 'text', required: true }, { name: 'unit', type: 'text' },
    ] },
    { name: 'applications', type: 'array', localized: true, fields: [{ name: 'title', type: 'text', required: true }, { name: 'description', type: 'textarea' }] },
    { name: 'relatedProducts', type: 'relationship', relationTo: 'products', hasMany: true },
    { name: 'price', type: 'number', min: 0 },
    { name: 'currency', type: 'select', options: ['IRR', 'IRT', 'USD', 'EUR'], defaultValue: 'IRR' },
    { name: 'showPrice', type: 'checkbox', defaultValue: false },
    { name: 'inventoryStatus', type: 'select', options: ['unknown', 'available', 'on-order', 'unavailable'], defaultValue: 'unknown' },
    { name: 'showInventory', type: 'checkbox', defaultValue: false },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
    publicSEO,
  ],
  hooks: { beforeChange: [protectContent], afterChange: [hooks.afterChange], afterDelete: [hooks.afterDelete] },
  versions: publicVersions,
}
