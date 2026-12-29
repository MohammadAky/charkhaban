'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { copy } from '@/lib/site'

const preferenceKey = 'charkhaban:analytics'

function getConsent() {
  try {
    const saved = localStorage.getItem(preferenceKey)
    return saved === null ? null : saved === 'allow'
  } catch {
    return false
  }
}

function subscribe(notify: () => void) {
  window.addEventListener('storage', notify)
  window.addEventListener(preferenceKey, notify)
  return () => {
    window.removeEventListener('storage', notify)
    window.removeEventListener(preferenceKey, notify)
  }
}

function startTagManager(id: string) {
  if (document.getElementById(id)) return
  const browser: Window & { dataLayer?: unknown[] } = window
  const dataLayer = (browser.dataLayer ??= [])
  function gtag(...args: unknown[]) {
    if (!args.length) return
    // Google expects an Arguments object in the data layer for gtag commands.
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments)
  }
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  gtag('js', new Date())
  dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const script = document.createElement('script')
  script.id = id
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${id}`
  document.head.appendChild(script)
}

export function AnalyticsConsent({ id }: { id: string }) {
  const pathname = usePathname()
  const consent = useSyncExternalStore<boolean | null | undefined>(subscribe, getConsent, () => undefined)
  const [editing, setEditing] = useState(false)
  const labels = copy.analytics

  useEffect(() => {
    if (consent) startTagManager(id)
    // Unload the container and its listeners when consent is withdrawn.
    else if (document.getElementById(id)) window.location.reload()
  }, [consent, id])

  function choose(allow: boolean) {
    try {
      localStorage.setItem(preferenceKey, allow ? 'allow' : 'decline')
    } catch {
      return
    }
    window.dispatchEvent(new Event(preferenceKey))
    setEditing(false)
  }

  if (consent === undefined) return null
  return (
    <>
      {consent === null || editing ? (
        <aside className="site-analytics site-glass" aria-label={labels.settings}>
          <p>{labels.notice}</p>
          <div className="site-actions">
            <button type="button" className="site-action site-action-primary" onClick={() => choose(true)}>{labels.accept}</button>
            <button type="button" className="site-action site-glass" onClick={() => choose(false)}>{labels.decline}</button>
          </div>
        </aside>
      ) : pathname === '/privacy' && (
        <div className="site-wrap site-actions">
          <button type="button" className="site-action site-glass" onClick={() => setEditing(true)}>{labels.settings}</button>
        </div>
      )}
    </>
  )
}
