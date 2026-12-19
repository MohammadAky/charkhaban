'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import type { Dictionary } from '@/lib/i18n'

export type InquiryResult = 'success' | 'invalid' | 'rateLimited' | 'unavailable'

export function InquiryForm({ products, selectedProduct, message, labels, initialResult }: {
  products: { id: number; title: string }[]
  selectedProduct?: number
  message?: string
  labels: Dictionary['inquiryForm']
  initialResult?: InquiryResult
}) {
  const [state, setState] = useState<InquiryResult | 'pending' | undefined>(initialResult)
  const pending = state === 'pending'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    setState('pending')
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, product: fields.product ? Number(fields.product) : undefined }),
      })
      const result = await response.json()
      if (response.ok && result.success === true) {
        form.reset()
        setState('success')
      } else if (result.error === 'invalid' || result.error === 'rateLimited') {
        setState(result.error)
      } else {
        setState('unavailable')
      }
    } catch {
      setState('unavailable')
    }
  }

  return <form className="site-form" method="post" action="/api/inquiry" onSubmit={submit} aria-busy={pending}>
    <p className="site-form-help">{labels.requiredHint}</p>
    <div className="site-form-grid">
      <label>{labels.name}<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label>{labels.phone}<input name="phone" type="tel" dir="ltr" autoComplete="tel" required maxLength={30} aria-describedby="inquiry-phone-help" />
        <small id="inquiry-phone-help">{labels.phoneHint}</small>
      </label>
      <label>{labels.email}<input name="email" type="email" dir="ltr" autoComplete="email" maxLength={254} /></label>
      <label>{labels.company}<input name="company" autoComplete="organization" maxLength={160} /></label>
      {products.length > 0 && <label className="site-form-wide">{labels.product}
        <select name="product" defaultValue={selectedProduct ?? ''}>
          <option value="">{labels.selectProduct}</option>
          {products.map((product) => <option key={product.id} value={product.id}>{product.title}</option>)}
        </select>
      </label>}
      <label className="site-form-wide">{labels.message}
        <textarea name="message" rows={6} required minLength={10} maxLength={4000} defaultValue={message} />
      </label>
    </div>
    <div hidden>
      <label>{labels.website}<input name="website" type="text" tabIndex={-1} autoComplete="off" maxLength={200} /></label>
    </div>
    <p className="site-form-help">{labels.privacyNotice} <Link href="/privacy">{labels.privacyLink}</Link></p>
    <button className="site-action site-action-primary" disabled={pending} type="submit">
      {pending ? labels.submitting : labels.submit}<ArrowLeft size={17} aria-hidden />
    </button>
    <div id="inquiry-status" tabIndex={-1} aria-live="polite" aria-atomic="true">
      {state && state !== 'pending' && <p className={`site-form-status site-form-status--${state}`}>{labels[state]}</p>}
    </div>
  </form>
}
