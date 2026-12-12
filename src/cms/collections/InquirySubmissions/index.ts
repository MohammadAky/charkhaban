import type { CollectionConfig } from 'payload'
import { adminOnly, canPublish } from '@/cms/access/roles'

export const InquirySubmissions: CollectionConfig = {
  slug: 'inquiry-submissions',
  access: { create: () => false, read: canPublish, update: canPublish, delete: adminOnly },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'phone', 'status', 'createdAt'] },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 100 },
    { name: 'phone', type: 'text', required: true, maxLength: 30 },
    { name: 'email', type: 'email' },
    { name: 'company', type: 'text', maxLength: 160 },
    { name: 'product', type: 'relationship', relationTo: 'products' },
    { name: 'message', type: 'textarea', required: true, maxLength: 4000 },
    { name: 'locale', type: 'select', options: ['fa', 'en'], defaultValue: 'fa', required: true },
    { name: 'status', type: 'select', options: ['new', 'in-progress', 'closed'], defaultValue: 'new', required: true },
  ],
}
