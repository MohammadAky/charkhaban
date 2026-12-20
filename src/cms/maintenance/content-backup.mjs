import 'dotenv/config'
import { spawn } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { cp, lstat, mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(import.meta.url)
// Reuse the adapter's installed PostgreSQL driver; do not add a competing client.
const { Client } = require(require.resolve('pg', { paths: [require.resolve('@payloadcms/db-postgres')] }))
const root = process.cwd()
const quote = value => `"${value.replaceAll('"', '""')}"`
const digest = value => createHash('sha256').update(value).digest('hex')

function connection(variable) {
  if (!/^[A-Z][A-Z0-9_]*$/.test(variable || '')) throw new Error('Provide a database environment-variable name.')
  const value = process.env[variable]
  if (!value) throw new Error(`${variable} is not set.`)
  const url = new URL(value)
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || url.pathname.length < 2) throw new Error('A named PostgreSQL database is required.')
  return value
}

function databaseIdentity(value) {
  const url = new URL(value)
  return digest(`${url.hostname.toLowerCase()}:${url.port || '5432'}/${decodeURIComponent(url.pathname.slice(1))}`)
}

function clientEnvironment(value) {
  const url = new URL(value)
  const env = {
    ...process.env, PGHOST: url.hostname, PGPORT: url.port || '5432',
    PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)), PGCONNECT_TIMEOUT: '10',
  }
  for (const [parameter, variable] of Object.entries({ sslmode: 'PGSSLMODE', sslrootcert: 'PGSSLROOTCERT', sslcert: 'PGSSLCERT', sslkey: 'PGSSLKEY', options: 'PGOPTIONS' })) {
    if (url.searchParams.has(parameter)) env[variable] = url.searchParams.get(parameter)
  }
  return env
}

async function run(command, args, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { env, windowsHide: true, shell: false })
    const chunks = []
    const errors = []
    child.stdout.on('data', chunk => chunks.push(chunk))
    child.stderr.on('data', chunk => errors.push(chunk))
    child.on('error', () => reject(new Error(`Unable to run ${path.basename(command)}; install PostgreSQL client tools or set PG_BIN.`)))
    child.on('close', code => code === 0
      ? resolve(Buffer.concat(chunks).toString('utf8').trim())
      : reject(new Error(`${path.basename(command)} failed (${code}): ${Buffer.concat(errors).toString('utf8').trim()}`)))
  })
}

function tool(name) {
  return process.env.PG_BIN ? path.join(process.env.PG_BIN, name + (process.platform === 'win32' ? '.exe' : '')) : name
}

async function withDatabase(value, operation) {
  const client = new Client({ connectionString: value, connectionTimeoutMillis: 10_000 })
  await client.connect()
  try { return await operation(client) } finally { await client.end() }
}

async function tables(client) {
  return (await client.query("select tablename from pg_tables where schemaname = 'public' order by tablename")).rows.map(row => row.tablename)
}

async function assertEmptyDatabase(client) {
  const objects = await client.query("select count(*)::int as count from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname not in ('pg_catalog','information_schema') and n.nspname not like 'pg_toast%' and c.relkind in ('r','p','v','m','S','f')")
  const types = await client.query("select count(*)::int as count from pg_type t join pg_namespace n on n.oid=t.typnamespace where n.nspname='public' and t.typtype='e'")
  if (objects.rows[0].count || types.rows[0].count) throw new Error('Target database must be empty; existing databases are never overwritten.')
}

async function exists(filename) {
  try { await lstat(filename); return true } catch (error) { if (error.code === 'ENOENT') return false; throw error }
}

async function filesIn(directory, relative = '') {
  const entries = await readdir(path.join(directory, relative), { withFileTypes: true })
  const result = []
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const name = relative ? `${relative}/${entry.name}` : entry.name
    if (entry.isSymbolicLink()) throw new Error('Symlinks are not allowed in backup media.')
    if (entry.isDirectory()) result.push(...await filesIn(directory, name))
    else if (entry.isFile()) result.push(name)
    else throw new Error('Unsupported media filesystem entry.')
  }
  return result
}

async function hashFile(filename) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(filename)) hash.update(chunk)
  return hash.digest('hex')
}

async function inventory(directory) {
  return Promise.all((await filesIn(directory)).map(async name => ({
    path: name, bytes: (await lstat(path.join(directory, name))).size,
    sha256: await hashFile(path.join(directory, name)),
  })))
}

async function databaseDetails(client) {
  const counts = {}
  for (const name of await tables(client)) counts[name] = (await client.query(`select count(*)::int as count from ${quote(name)}`)).rows[0].count
  const migrations = (await client.query('select name, batch from payload_migrations order by id')).rows
  const version = (await client.query('show server_version')).rows[0].server_version
  return { counts, migrations, postgresVersion: version }
}

async function dumpDatabase(value, filename) {
  return withDatabase(value, async client => {
    await client.query('begin isolation level repeatable read read only')
    try {
      const snapshot = (await client.query('select pg_export_snapshot() as snapshot')).rows[0].snapshot
      const details = await databaseDetails(client)
      await run(tool('pg_dump'), ['--format=custom', '--no-owner', '--no-acl', '--snapshot', snapshot, '--file', filename], clientEnvironment(value))
      await client.query('commit')
      return details
    } catch (error) { await client.query('rollback'); throw error }
  })
}

async function restoreDatabase(value, filename) {
  await withDatabase(value, assertEmptyDatabase)
  await run(tool('pg_restore'), ['--exit-on-error', '--single-transaction', '--no-owner', '--no-acl', '--dbname', decodeURIComponent(new URL(value).pathname.slice(1)), filename], clientEnvironment(value))
}

async function removePrivateData(value) {
  return withDatabase(value, async client => {
    await client.query('begin')
    try {
      const names = await tables(client)
      // Only a newly restored scratch database is passed here. Never truncate users
      // with CASCADE: doing so could also truncate public content through relations.
      for (const name of ['users_sessions', 'payload_locked_documents', 'payload_preferences', 'inquiry_submissions', 'inquiry_limits', 'form_submissions', 'payload_jobs', 'payload_kv', 'posts_populated_authors', '_posts_v_version_populated_authors']) {
        if (names.includes(name)) await client.query(`delete from ${quote(name)}`)
      }
      const references = (await client.query(`select c.conrelid::regclass::text as table_name, a.attname as column_name, a.attnotnull
        from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum=any(c.conkey)
        where c.contype='f' and c.confrelid='public.users'::regclass`)).rows
      for (const reference of references) {
        if (reference.attnotnull) {
          const count = (await client.query(`select count(*)::int as count from ${reference.table_name} where ${quote(reference.column_name)} is not null`)).rows[0].count
          if (count) throw new Error('Cannot safely remove a required user relation from the shared snapshot.')
        } else await client.query(`update ${reference.table_name} set ${quote(reference.column_name)}=null where ${quote(reference.column_name)} is not null`)
      }
      await client.query('delete from users')
      await client.query('commit')
    } catch (error) { await client.query('rollback'); throw error }
  })
}

function backupOutput(directory) {
  const output = path.resolve(directory)
  for (const forbidden of [path.join(root, 'public'), path.join(root, '.git')]) {
    if (output === forbidden || output.startsWith(forbidden + path.sep)) throw new Error('Backups must stay outside public and .git.')
  }
  return output
}

export async function createContentBackup({ directory, databaseVariable = 'DATABASE_URL', scratchVariable }) {
  const source = connection(databaseVariable)
  const output = backupOutput(directory)
  if (await exists(output)) throw new Error('Backup output already exists; choose a new directory.')
  // A share backup is scrubbed only on an explicit, empty, separate scratch DB.
  const scratch = scratchVariable ? connection(scratchVariable) : undefined
  if (scratch && databaseIdentity(source) === databaseIdentity(scratch)) throw new Error('Scratch database must differ from the source database.')
  if (scratch) await withDatabase(scratch, assertEmptyDatabase)
  const sourceMedia = path.join(root, 'public/media')
  const mediaBefore = await inventory(sourceMedia)
  await mkdir(output, { recursive: true })
  const dump = path.join(output, 'database.dump')
  const sourceDetails = await dumpDatabase(source, dump)
  if (scratch) {
    await restoreDatabase(scratch, dump)
    await removePrivateData(scratch)
    // Replace only this new bundle's dump; the live database is never modified.
    await dumpDatabase(scratch, dump)
  }
  // Deployments may link public/media to persistent storage. The backup must
  // contain independent files rather than a link back to the live directory.
  await cp(sourceMedia, path.join(output, 'media'), { recursive: true, dereference: true, errorOnExist: true, force: false })
  const mediaAfter = await inventory(sourceMedia)
  const mediaCopy = await inventory(path.join(output, 'media'))
  if (JSON.stringify(mediaBefore) !== JSON.stringify(mediaAfter) || JSON.stringify(mediaBefore) !== JSON.stringify(mediaCopy)) {
    throw new Error('Media changed during backup; stop editorial uploads and retry with a new output directory.')
  }
  const details = scratch ? await withDatabase(scratch, databaseDetails) : sourceDetails
  for (const table of ['pages', 'posts', 'products', 'media', 'projects', 'customers']) {
    if (details.counts[table] !== sourceDetails.counts[table]) throw new Error('Shared backup unexpectedly changed public content counts.')
  }
  const version = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
  const manifest = {
    format: 'charkhaban-content-backup', version: 1, createdAt: new Date().toISOString(),
    mode: scratch ? 'shared-content' : 'owner-private-full',
    codeCommit: await run('git', ['rev-parse', 'HEAD']),
    packages: { payload: version.dependencies.payload, next: version.dependencies.next, packageManager: version.packageManager },
    ...details, dump: { path: 'database.dump', sha256: await hashFile(dump), bytes: (await lstat(dump)).size },
    media: mediaCopy,
    migrationPolicy: 'Schema and migration history are restored together. Do not run initial migrations or seed commands on this restored schema. Development baseline must be aligned with committed migrations on staging before future upgrades.',
    removedPrivateData: scratch ? ['users and sessions', 'form and inquiry submissions', 'inquiry limits', 'jobs', 'preferences', 'document locks', 'key-value cache', 'staff ownership and author relations'] : [],
  }
  await cp(path.join(root, 'docs/backup-restore.md'), path.join(output, 'RESTORE.md'))
  await writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' })
  console.log(`Created ${manifest.mode}: ${output}`)
  console.log(`Products: ${details.counts.products}; articles: ${details.counts.posts}; pages: ${details.counts.pages}; media files: ${mediaCopy.length}`)
  return manifest
}

export async function restoreContentBackup({ directory, databaseVariable, mediaDirectory }) {
  const bundle = path.resolve(directory)
  const manifest = JSON.parse(await readFile(path.join(bundle, 'manifest.json'), 'utf8'))
  if (manifest.format !== 'charkhaban-content-backup' || manifest.version !== 1 || manifest.dump.path !== 'database.dump' || !Array.isArray(manifest.media)) throw new Error('Unsupported backup manifest.')
  if (await hashFile(path.join(bundle, 'database.dump')) !== manifest.dump.sha256) throw new Error('Database dump checksum mismatch.')
  for (const entry of manifest.media) {
    const resolved = path.resolve(bundle, 'media', entry.path)
    if (!resolved.startsWith(path.resolve(bundle, 'media') + path.sep)) throw new Error('Unsafe media path in manifest.')
  }
  if (JSON.stringify(await inventory(path.join(bundle, 'media'))) !== JSON.stringify(manifest.media)) throw new Error('Media inventory or checksum mismatch.')
  const target = connection(databaseVariable)
  await withDatabase(target, assertEmptyDatabase)
  const destination = path.resolve(mediaDirectory)
  if (await exists(destination)) throw new Error('Media destination must not exist; preserve the current media and choose a fresh destination.')
  await mkdir(path.dirname(destination), { recursive: true })
  const stagedMedia = `${destination}.restore-${randomUUID()}`
  await cp(path.join(bundle, 'media'), stagedMedia, { recursive: true, force: false, errorOnExist: true })
  await restoreDatabase(target, path.join(bundle, 'database.dump'))
  await rename(stagedMedia, destination)
  const details = await withDatabase(target, databaseDetails)
  if (JSON.stringify(details.counts) !== JSON.stringify(manifest.counts)) throw new Error('Restored record counts differ from the manifest.')
  console.log(`Restored ${manifest.mode}; ${manifest.media.length} verified media files.`)
  return details
}
