import { ownerField } from '@/cms/access/content'
import { canPublish, isPublisher } from '@/cms/access/roles'
import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { anyone } from '@/cms/access/anyone'
import { authenticated } from '@/cms/access/authenticated'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  access: {
    create: authenticated,
    delete: canPublish,
    read: anyone,
    update: ({ req }): import('payload').AccessResult => isPublisher(req.user) ? true : req.user ? { owner: { equals: req.user.id } } : false,
  },
  hooks: {
    beforeChange: [({ data, req, operation }) => {
      if (req.user && (operation === 'create' || !isPublisher(req.user))) data.owner = req.user.id
      return data
    }],
  },
  fields: [
    ownerField,
    {
      name: 'alt',
      localized: true,
      required: true,
      type: 'text',
      //required: true,
    },
    {
      name: 'caption',
      localized: true,
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
      },
      {
        name: 'small',
        width: 600,
      },
      {
        name: 'medium',
        width: 900,
      },
      {
        name: 'large',
        width: 1400,
      },
      {
        name: 'xlarge',
        width: 1920,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
      },
    ],
  },
}
