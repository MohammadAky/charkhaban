import type { CollectionConfig } from 'payload'
import { contentAccess, protectContent } from '@/cms/access/content'
import { titleAndSlug, publicVersions } from '@/cms/fields/publicContent'
import { catalogRevalidation } from '@/cms/hooks/revalidateCatalog'

const hooks = catalogRevalidation('customers')
export const Customers: CollectionConfig = {
  slug: 'customers', access: contentAccess, admin: { useAsTitle: 'title' },
  fields: [...titleAndSlug, { name: 'logo', type: 'upload', relationTo: 'media' }, { name: 'website', type: 'text' }, { name: 'order', type: 'number', defaultValue: 0 }],
  hooks: { beforeChange: [protectContent], afterChange: [hooks.afterChange], afterDelete: [hooks.afterDelete] }, versions: publicVersions,
}
