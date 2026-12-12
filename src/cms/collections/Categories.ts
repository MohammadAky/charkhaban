import { revalidateTag } from 'next/cache'
import { canPublish } from '@/cms/access/roles'
import type { CollectionConfig } from 'payload'

import { anyone } from '@/cms/access/anyone'
import { slugField } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: {
    create: canPublish,
    delete: canPublish,
    read: anyone,
    update: canPublish,
  },
  admin: {
    useAsTitle: 'title',
  },
  hooks: { afterChange: [({ doc, req }) => { if (!req.context.disableRevalidate) { revalidateTag('categories', 'max'); revalidateTag('posts-sitemap', 'max') }; return doc }], afterDelete: [({ doc, req }) => { if (!req.context.disableRevalidate) { revalidateTag('categories', 'max'); revalidateTag('posts-sitemap', 'max') }; return doc }] },
  fields: [
    {
      name: 'title', localized: true,
      type: 'text',
      required: true,
    },
    slugField({
      position: undefined,
    }),
  ],
}
