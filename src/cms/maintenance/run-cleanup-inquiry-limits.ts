import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../../payload.config'
import { cleanupInquiryLimits } from './cleanupInquiryLimits'

const payload = await getPayload({ config })
let exitCode = 0

try {
  const deleted = await cleanupInquiryLimits(payload)
  console.log(`Deleted ${deleted} expired inquiry limit record(s).`)
} catch (error) {
  console.error('Inquiry limit cleanup failed.', error)
  exitCode = 1
} finally {
  await payload.destroy()
}

process.exit(exitCode)
