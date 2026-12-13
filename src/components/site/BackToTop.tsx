'use client'

import { ArrowUp } from 'lucide-react'
import { useSyncExternalStore } from 'react'

const SCROLL_THRESHOLD = 480

const subscribe = (onStoreChange: () => void) => {
  window.addEventListener('scroll', onStoreChange, { passive: true })
  return () => window.removeEventListener('scroll', onStoreChange)
}

const getSnapshot = () => window.scrollY > SCROLL_THRESHOLD

const getServerSnapshot = () => false

export function BackToTop({ label }: { label: string }) {
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  if (!visible) return null

  const handleClick = () => {
    document.getElementById('main-content')?.focus({ preventScroll: true })
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      className="site-back-to-top site-icon-button"
      aria-label={label}
      title={label}
      onClick={handleClick}
    >
      <ArrowUp size={21} aria-hidden />
    </button>
  )
}
