import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../../payload.config'
import { importReceivedReferences } from './import-references'

if (process.env.NODE_ENV === 'production') {
  throw new Error('Reference import is disabled in production.')
}

const payload = await getPayload({ config })
try {
  const result = await importReceivedReferences(payload)
  console.log(`Reference import complete: ${result.imported} updated, ${result.skipped} unchanged.`)
  if (result.backupPath) console.log(`Product backup saved to ${result.backupPath}`)
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Reference import failed.')
  process.exitCode = 1
} finally {
  await payload.destroy()
}

// Some Next.js imported utilities retain handles after the database closes.
process.exit(process.exitCode ?? 0)
