import type { CollectionConfig } from 'payload'

export const InquiryLimits: CollectionConfig = {
  slug: 'inquiry-limits',
  admin: { hidden: true },
  access: {
    create: () => false,
    read: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, maxLength: 150 },
    { name: 'expiresAt', type: 'date', required: true, index: true },
  ],
}
