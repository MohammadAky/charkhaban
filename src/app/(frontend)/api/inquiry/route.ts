import { validateInquiry } from '@/lib/inquiries/validation'
import { saveInquiry } from '@/lib/queries/inquiries'

export const runtime = 'nodejs'

const fail = (error: 'invalid' | 'rateLimited' | 'unavailable', status: number) =>
  Response.json({ success: false, error }, { status, headers: { 'Cache-Control': 'no-store', ...(status === 429 ? { 'Retry-After': '600' } : {}) } })

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return fail('invalid', 403)
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail('invalid', 400)
  try {
    const reader = request.body?.getReader()
    if (!reader) return fail('invalid', 400)
    const chunks: Uint8Array[] = []
    let length = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > 24_000) { await reader.cancel(); return fail('invalid', 413) }
      chunks.push(value)
    }
    const input = validateInquiry(JSON.parse(Buffer.concat(chunks).toString('utf8')))
    if (!input) return fail('invalid', 400)
    if (input.website) return Response.json({ success: true })
    // Only trust an IP header when the deployment proxy is configured to replace it.
    const client = process.env.TRUST_PROXY === 'true'
      ? request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unidentified'
      : 'direct-connection'
    const result = await saveInquiry(input, client)
    if (result === 'rateLimited') return fail('rateLimited', 429)
    if (result === 'invalid') return fail('invalid', 400)
    return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    if (error instanceof SyntaxError) return fail('invalid', 400)
    console.error('Inquiry submission could not be stored')
    return fail('unavailable', 503)
  }
}
