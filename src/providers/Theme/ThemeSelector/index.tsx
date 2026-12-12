'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import React, { useSyncExternalStore } from 'react'


import { useTheme, getThemePreference, subscribeTheme } from '..'
import { getDictionary } from '@/lib/i18n'

export const ThemeSelector: React.FC = () => {
  const { setTheme } = useTheme()
  const value = useSyncExternalStore(subscribeTheme, getThemePreference, () => 'auto' as const)
  const dictionary = getDictionary('fa')
  const onThemeChange = (themeToSet: string) => {
    if (themeToSet === 'auto') setTheme(null)
    else if (themeToSet === 'light' || themeToSet === 'dark') setTheme(themeToSet)
  }

  return (
    <Select onValueChange={onThemeChange} value={value}>
      <SelectTrigger
        aria-label={dictionary.selectTheme}
        className="w-auto bg-transparent gap-2 ps-0 md:ps-3 border-none"
      >
        <SelectValue placeholder={dictionary.theme} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="auto">{dictionary.auto}</SelectItem>
        <SelectItem value="light">{dictionary.light}</SelectItem>
        <SelectItem value="dark">{dictionary.dark}</SelectItem>
      </SelectContent>
    </Select>
  )
}
