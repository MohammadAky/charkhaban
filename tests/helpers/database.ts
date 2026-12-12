import 'dotenv/config'

export function selectTestDatabase() {
  const value = process.env.TEST_DATABASE_URL
  if (!value || !new URL(value).pathname.slice(1).endsWith('_test')) {
    throw new Error('TEST_DATABASE_URL must name a dedicated database ending in _test')
  }
  process.env.DATABASE_URL = value
  return value
}
