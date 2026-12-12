import type { CollectionConfig } from 'payload'
import { adminOnly, staffOnly, isAdmin } from '@/cms/access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: staffOnly,
    create: adminOnly,
    delete: adminOnly,
    update: adminOnly,
    read: ({ req }) => isAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false,
  },
  admin: { defaultColumns: ['name', 'email', 'role'], useAsTitle: 'name' },
  auth: { maxLoginAttempts: 5, lockTime: 600_000 },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role', type: 'select', required: true, defaultValue: 'author', saveToJWT: true,
      options: ['admin', 'editor', 'author'],
      access: { update: ({ req }) => isAdmin(req.user) },
    },
  ],
  hooks: {
    beforeChange: [async ({ data, req, operation }) => {
      if (operation === 'create') {
        const users = await req.payload.count({ collection: 'users', overrideAccess: true, req })
        if (users.totalDocs === 0) data.role = 'admin'
      }
      return data
    }],
  },
  timestamps: true,
}
