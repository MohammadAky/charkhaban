import en from './dictionaries/en.json'
import fa from './dictionaries/fa.json'

export type Locale = 'fa' | 'en'

export const defaultLocale: Locale = 'fa'

export function isLocale(value: string): value is Locale {
  return value === 'fa' || value === 'en'
}

export function getDirection(locale: Locale): 'rtl' | 'ltr' {
  return locale === 'fa' ? 'rtl' : 'ltr'
}

export type Dictionary = typeof fa

export function getDictionary(locale: Locale): Dictionary {
  return locale === 'fa' ? fa : en
}
