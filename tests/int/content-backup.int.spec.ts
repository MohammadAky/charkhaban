import { createHash } from 'node:crypto'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createContentBackup, restoreContentBackup } from '../../src/cms/maintenance/content-backup.mjs'

let temporary: string
const variable = 'BACKUP_GUARD_DATABASE_URL'
let previous: string | undefined
const emptyHash = createHash('sha256').update('').digest('hex')

beforeEach(async () => {
  temporary = await mkdtemp(path.join(os.tmpdir(), 'charkhaban-backup-'))
  previous = process.env[variable]
  // Deliberately unreachable: these rejection paths must run before DB access.
  process.env[variable] = 'postgres://fixture:fixture@127.0.0.1:1/backup_guard_test'
})

afterEach(async () => {
  if (previous === undefined) delete process.env[variable]
  else process.env[variable] = previous
  await rm(temporary, { recursive: true, force: true })
})

async function bundle(overrides: Record<string, unknown> = {}) {
  await writeFile(path.join(temporary, 'database.dump'), '')
  await mkdir(path.join(temporary, 'media'))
  await writeFile(path.join(temporary, 'manifest.json'), JSON.stringify({
    format: 'charkhaban-content-backup', version: 1,
    dump: { path: 'database.dump', sha256: emptyHash }, media: [], ...overrides,
  }))
  return { directory: temporary, databaseVariable: variable, mediaDirectory: path.join(temporary, 'restored-media') }
}

describe('content backup rejection boundaries', () => {
  it('rejects a corrupted dump before touching the destination', async () => {
    await expect(restoreContentBackup(await bundle({ dump: { path: 'database.dump', sha256: 'wrong' } })))
      .rejects.toThrow('Database dump checksum mismatch')
  })

  it('rejects media traversal before reading outside the bundle', async () => {
    await expect(restoreContentBackup(await bundle({ media: [{ path: '../../.env', bytes: 0, sha256: emptyHash }] })))
      .rejects.toThrow('Unsafe media path')
  })

  it('rejects omitted or altered media before accessing the database', async () => {
    await expect(restoreContentBackup(await bundle({ media: [{ path: 'missing.webp', bytes: 0, sha256: emptyHash }] })))
      .rejects.toThrow('Media inventory or checksum mismatch')
  })

  it('rejects unlisted media files', async () => {
    const options = await bundle()
    await writeFile(path.join(temporary, 'media/unlisted.webp'), 'unexpected')
    await expect(restoreContentBackup(options)).rejects.toThrow('Media inventory or checksum mismatch')
  })

  it('prevents a backup from being written into the public directory', async () => {
    await expect(createContentBackup({ directory: path.join(process.cwd(), 'public/forbidden-backup'), databaseVariable: variable, scratchVariable: undefined }))
      .rejects.toThrow('Backups must stay outside public and .git')
  })

  it('never overwrites an existing backup directory', async () => {
    await expect(createContentBackup({ directory: temporary, databaseVariable: variable, scratchVariable: undefined }))
      .rejects.toThrow('Backup output already exists')
  })

  it('never sanitizes the source database as its scratch target', async () => {
    await expect(createContentBackup({ directory: path.join(temporary, 'new-bundle'), databaseVariable: variable, scratchVariable: variable }))
      .rejects.toThrow('Scratch database must differ from the source')
  })
})
