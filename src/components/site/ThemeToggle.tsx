'use client'

import { Moon, Sun } from 'lucide-react'

import { useTheme } from '@/providers/Theme'

export function ThemeToggle({ darkLabel, lightLabel }: { darkLabel: string; lightLabel: string }) {
  const { theme, setTheme } = useTheme()
  const isDark = theme === 'dark'
  const label = isDark ? lightLabel : darkLabel

  return (
    <button
      type="button"
      className="site-theme-toggle site-icon-button"
      aria-label={label}
      title={label}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun size={21} aria-hidden /> : <Moon size={21} aria-hidden />}
    </button>
  )
}
