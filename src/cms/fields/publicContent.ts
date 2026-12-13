import type { Field } from 'payload'
import { slugField } from 'payload'
import { ownerField } from '@/cms/access/content'

export const titleAndSlug: Field[] = [
  ownerField,
  { name: 'title', type: 'text', localized: true, required: true },
  slugField(),
  { name: 'excerpt', type: 'textarea', localized: true },
]

export const publicSEO: Field = {
  name: 'meta', type: 'group', fields: [
    { name: 'title', type: 'text', localized: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'canonical', type: 'text', validate: (value: string | null | undefined) => !value || /^https?:\/\//.test(value) || 'Use an absolute HTTP or HTTPS URL.' },
    { name: 'noIndex', type: 'checkbox', defaultValue: false },
  ],
}

export const seoIndexabilityFields: Field[] = [
  {
    name: 'canonical',
    type: 'text',
    validate: (value: string | null | undefined) => !value || /^https?:\/\//.test(value) || 'Use an absolute HTTP or HTTPS URL.',
  },
  { name: 'noIndex', type: 'checkbox', defaultValue: false },
]

export const publicVersions = {
  drafts: { autosave: { interval: 800 }, schedulePublish: true },
  maxPerDoc: 30,
}
