'use client'

import { Menu, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export function MobileNavigation({ children, openLabel, closeLabel, navigationLabel }: {
  children: ReactNode
  openLabel: string
  closeLabel: string
  navigationLabel: string
}) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLElement>(null)
  const menuId = useId()

  function close() {
    setOpen(false)
    button.current?.focus()
  }

  return <div
    className="site-mobile"
    onKeyDown={(event) => {
      if (open && event.key === 'Escape') {
        event.preventDefault()
        close()
      }
    }}
    onBlur={(event) => {
      if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}
  >
    <button
      type="button"
      className="site-menu-toggle"
      ref={button}
      aria-expanded={open}
      aria-controls={menuId}
      aria-label={open ? closeLabel : openLabel}
      onClick={() => setOpen(!open)}
      onKeyDown={(event) => {
        if (open && event.key === 'ArrowDown') {
          event.preventDefault()
          menu.current?.querySelector('a')?.focus()
        }
      }}
    >{open ? <X size={21} aria-hidden /> : <Menu size={23} aria-hidden />}</button>
    <nav
      ref={menu}
      id={menuId}
      className="site-mobile-links"
      aria-label={navigationLabel}
      hidden={!open}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('a')) setOpen(false)
      }}
    >{children}</nav>
  </div>
}
