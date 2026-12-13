import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../../payload.config'
import { seedCompany } from './company'

if (process.env.NODE_ENV === 'production') throw new Error('Use the editorial workflow in production')

const payload = await getPayload({ config })
try {
  await seedCompany(payload)
  console.log('Company content initialized. Existing editorial records were preserved.')
} finally {
  await payload.destroy()
}
// Next's imported development utilities may retain handles after the database closes.
process.exit(0)
