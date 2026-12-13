import 'server-only'
import { getPayload } from 'payload'
import config from '@payload-config'

export async function databaseReady(): Promise<boolean> {
  try {
    const payload = await getPayload({ config })
    // Exercise the configured schema without returning private records or counts.
    await payload.count({ collection: 'users', overrideAccess: true })
    return true
  } catch {
    return false
  }
}
