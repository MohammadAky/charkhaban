import { validateInquiry } from '@/lib/inquiries/validation'
import { saveInquiry } from '@/lib/queries/inquiries'
import { getServerSideURL } from '@/utilities/getURL'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  const nativeForm = contentType === 'application/x-www-form-urlencoded'
  const respond = (result: 'success' | 'invalid' | 'rateLimited' | 'unavailable', status: number) => {
    const headers = new Headers({ 'Cache-Control': 'no-store' })
    if (status === 429) headers.set('Retry-After', '600')
    if (nativeForm) {
      headers.set('Location', `/contact?inquiry=${result}#inquiry-status`)
      return new Response(null, { status: 303, headers })
    }
    return Response.json(
      result === 'success' ? { success: true } : { success: false, error: result },
      { status, headers },
    )
  }

  const trustProxy = process.env.TRUST_PROXY === 'true'
  const expectedOrigin = new URL(trustProxy ? getServerSideURL() : request.url).origin
  const origin = request.headers.get('origin')
  if ((origin || nativeForm) && origin !== expectedOrigin) return respond('invalid', 403)
  if (!nativeForm && contentType !== 'application/json') return respond('invalid', 400)
  try {
    const reader = request.body?.getReader()
    if (!reader) return respond('invalid', 400)
    const chunks: Uint8Array[] = []
    let length = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > (nativeForm ? 48_000 : 24_000)) {
        await reader.cancel()
        return respond('invalid', 413)
      }
      chunks.push(value)
    }
    const body = Buffer.concat(chunks).toString('utf8')
    const input = validateInquiry(nativeForm ? Object.fromEntries(new URLSearchParams(body)) : JSON.parse(body))
    if (!input) return respond('invalid', 400)
    if (input.website) return respond('success', 200)
    // Only trust an IP header when the deployment proxy is configured to replace it.
    const client = trustProxy
      ? request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unidentified'
      : 'direct-connection'
    const result = await saveInquiry(input, client)
    if (result === 'rateLimited') return respond('rateLimited', 429)
    if (result === 'invalid') return respond('invalid', 400)
    return respond('success', 200)
  } catch (error) {
    if (error instanceof SyntaxError) return respond('invalid', 400)
    console.error('Inquiry submission could not be stored')
    return respond('unavailable', 503)
  }
}
