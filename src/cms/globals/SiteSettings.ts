import type { GlobalConfig } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'
import { adminOnly } from '@/cms/access/roles'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings', access: { read: () => true, update: adminOnly },
  fields: [
    { name: 'organizationName', type: 'text', localized: true },
    { name: 'heroTitle', type: 'text', localized: true },
    { name: 'heroDescription', type: 'textarea', localized: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'intro', type: 'textarea', localized: true },
    { name: 'services', type: 'array', localized: true, fields: [{ name: 'title', type: 'text', required: true }, { name: 'description', type: 'textarea', required: true }] },
    { name: 'processSteps', type: 'array', localized: true, fields: [{ name: 'title', type: 'text', required: true }, { name: 'description', type: 'textarea', required: true }] },
    { name: 'faq', type: 'array', localized: true, fields: [{ name: 'question', type: 'text', required: true }, { name: 'answer', type: 'textarea', required: true }] },
    { name: 'phone', type: 'text' }, { name: 'email', type: 'email' },
    { name: 'address', type: 'textarea', localized: true }, { name: 'businessHours', type: 'text', localized: true },
    { name: 'catalogue', type: 'upload', relationTo: 'media' },
    { name: 'catalogueApproved', type: 'checkbox', defaultValue: false },
    { name: 'canonicalOrigin', type: 'text', defaultValue: 'https://charkhaban.com' },
    { name: 'socialImage', type: 'upload', relationTo: 'media' },
  ],
  hooks: { afterChange: [({ doc, req }) => {
    if (!req.context.disableRevalidate) {
      revalidatePath('/', 'layout')
      revalidateTag('global_site-settings', { expire: 0 })
      revalidateTag('catalog', { expire: 0 })
    }
    return doc
  }] },
}
