import { randomBytes } from 'node:crypto'
import type { Payload } from 'payload'
import type { User } from '../../src/payload-types'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { connectTestPayload } from '../helpers/fixtures'

let payload: Payload
let editor: User
let author: User
let postID: number
let searchID: number
const prefix = `search-access-${Date.now()}`
const context = { disableRevalidate: true }
const createdUsers: number[] = []

vi.mock('next/cache', () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }))

describe('search index authorization against a dedicated PostgreSQL database', () => {
  beforeAll(async () => {
    payload = await connectTestPayload()
    const makeUser = async (role: 'admin' | 'editor' | 'author') => {
      const user = await payload.create({ collection: 'users', data: {
        role,
        name: `${prefix}-${role}`,
        email: `${prefix}-${role}@example.invalid`,
        password: randomBytes(32).toString('hex'),
      } })
      createdUsers.push(user.id)
      return user
    }

    await makeUser('admin')
    editor = await makeUser('editor')
    author = await makeUser('author')

    const post = await payload.create({
      collection: 'posts',
      overrideAccess: true,
      context,
      locale: 'fa',
      data: {
        _status: 'published',
        content: {
          root: {
            type: 'root', version: 1, direction: 'rtl', format: '', indent: 0,
            children: [{
              type: 'paragraph', version: 1, direction: 'rtl', format: '', indent: 0,
              children: [{ type: 'text', version: 1, detail: 0, format: 0, mode: 'normal', style: '', text: prefix }],
            }],
          },
        },
        slug: prefix,
        title: prefix,
      },
    })
    postID = post.id

    const searchDoc = await payload.create({
      collection: 'search',
      overrideAccess: true,
      context,
      data: { title: prefix, doc: { relationTo: 'posts', value: postID } },
    })
    searchID = searchDoc.id
  }, 120_000)

  afterAll(async () => {
    if (!payload) return
    if (searchID) await payload.delete({ collection: 'search', id: searchID, overrideAccess: true, context })
    if (postID) await payload.delete({ collection: 'posts', id: postID, overrideAccess: true, context })
    for (const id of createdUsers) await payload.delete({ collection: 'users', id })
    await payload.destroy()
  }, 120_000)

  it('limits search index mutations to publishers and keeps creation disabled publicly', async () => {
    await expect(payload.update({
      collection: 'search', id: searchID, user: author, overrideAccess: false, context, data: { title: 'author edit' },
    })).rejects.toThrow()
    await expect(payload.delete({
      collection: 'search', id: searchID, user: author, overrideAccess: false, context,
    })).rejects.toThrow()

    await payload.update({
      collection: 'search', id: searchID, user: editor, overrideAccess: false, context, data: { title: 'editor edit' },
    })
    await expect(payload.create({
      collection: 'search', overrideAccess: false, context,
      data: { title: 'public create', doc: { relationTo: 'posts', value: postID } },
    })).rejects.toThrow()
    await payload.delete({ collection: 'search', id: searchID, user: editor, overrideAccess: false, context })
    searchID = 0
  })
})
