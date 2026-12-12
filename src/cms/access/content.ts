import { APIError, type Access, type CollectionBeforeChangeHook, type CollectionConfig, type Field } from 'payload'
import { canPublish, isPublisher, staffOnly } from './roles'

const ownDrafts: Access = ({ req }): import('payload').AccessResult => {
  if (isPublisher(req.user)) return true
  if (!req.user) return false
  return { and: [{ owner: { equals: req.user.id } }, { _status: { equals: 'draft' } }] }
}

export const contentAccess: CollectionConfig['access'] = {
  create: staffOnly,
  update: ownDrafts,
  delete: canPublish,
  readVersions: ownDrafts,
  read: ({ req }): import('payload').AccessResult => {
    if (isPublisher(req.user)) return true
    const published = { _status: { equals: 'published' } }
    if (!req.user) return published
    return { or: [published, { and: [{ owner: { equals: req.user.id } }, { _status: { equals: 'draft' } }] }] }
  },
}

export const ownerField: Field = {
  name: 'owner', type: 'relationship', relationTo: 'users',
  admin: { position: 'sidebar', readOnly: true },
}

export const protectContent: CollectionBeforeChangeHook = ({ data, req, operation, originalDoc }) => {
  if (!req.user) return data // Trusted server Local API and jobs use overrideAccess.
  if (operation === 'create') data.owner = req.user.id
  if (!isPublisher(req.user)) {
    if (data._status === 'published' || (operation === 'update' && originalDoc?._status === 'published')) {
      throw new APIError('Authors can only edit their own drafts.', 403)
    }
    if (operation === 'update' && originalDoc?.owner !== req.user.id) {
      throw new APIError('Authors can only edit their own drafts.', 403)
    }
    data.owner = req.user.id
    data._status = 'draft'
  }
  return data
}
