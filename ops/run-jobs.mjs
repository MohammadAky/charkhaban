const secret = process.env.CRON_SECRET
if (!secret) throw new Error('CRON_SECRET is required for the publication job runner')

const response = await fetch('http://127.0.0.1:3000/api/payload-jobs/run?limit=10', {
  headers: { Authorization: `Bearer ${secret}` },
  signal: AbortSignal.timeout(50_000),
})
if (response.status !== 200) {
  throw new Error(`Payload job runner returned HTTP ${response.status}`)
}
console.log('Payload job runner returned HTTP 200')
