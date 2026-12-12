'use client'

import React, { createContext, use, useSyncExternalStore } from 'react'
import type { Theme, ThemeContextType } from './types'
import { defaultTheme, getImplicitPreference, themeLocalStorageKey } from './shared'
import { themeIsValid } from './types'

export const getThemePreference = (): Theme | 'auto' => {
  try {
    const preference = window.localStorage.getItem(themeLocalStorageKey)
    return themeIsValid(preference) ? preference : 'auto'
  } catch {
    return 'auto'
  }
}

const readTheme = (): Theme => {
  const theme = document.documentElement.getAttribute('data-theme')
  return themeIsValid(theme) ? theme : defaultTheme
}

export const subscribeTheme = (onChange: () => void) => {
  const synchronize = () => {
    const preference = getThemePreference()
    document.documentElement.setAttribute('data-theme', preference === 'auto' ? getImplicitPreference() || defaultTheme : preference)
    onChange()
  }
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  window.addEventListener('storage', synchronize)
  mediaQuery.addEventListener('change', synchronize)
  return () => {
    observer.disconnect()
    window.removeEventListener('storage', synchronize)
    mediaQuery.removeEventListener('change', synchronize)
  }
}

const setTheme = (theme: Theme | null) => {
  try {
    if (theme === null) window.localStorage.removeItem(themeLocalStorageKey)
    else window.localStorage.setItem(themeLocalStorageKey, theme)
  } catch {
    // Theme changes still work when persistent storage is unavailable.
  }
  document.documentElement.setAttribute('data-theme', theme || getImplicitPreference() || defaultTheme)
}

const ThemeContext = createContext<ThemeContextType>({ setTheme, theme: defaultTheme })

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, (): Theme => defaultTheme)
  return <ThemeContext value={{ setTheme, theme }}>{children}</ThemeContext>
}

export const useTheme = (): ThemeContextType => use(ThemeContext)
