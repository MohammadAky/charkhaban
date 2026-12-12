import type { CollectionConfig } from 'payload'
import { contentAccess, protectContent } from '@/cms/access/content'
import { titleAndSlug, publicSEO, publicVersions } from '@/cms/fields/publicContent'
import { catalogRevalidation } from '@/cms/hooks/revalidateCatalog'

const hooks = catalogRevalidation('product-categories')
export const ProductCategories: CollectionConfig = {
  slug: 'product-categories', access: contentAccess,
  admin: { useAsTitle: 'title' },
  fields: [...titleAndSlug, { name: 'description', type: 'textarea', localized: true }, { name: 'image', type: 'upload', relationTo: 'media' }, { name: 'order', type: 'number', defaultValue: 0 }, publicSEO],
  hooks: { beforeChange: [protectContent], afterChange: [hooks.afterChange], afterDelete: [hooks.afterDelete] }, versions: publicVersions,
}
