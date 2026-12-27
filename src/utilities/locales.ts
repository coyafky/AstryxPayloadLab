export const locales = ['en', 'zh', 'th', 'ar'] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

export const localeLabels: Record<Locale, string> = {
  en: 'English',
  zh: '简体中文',
  th: 'ไทย',
  ar: 'العربية',
}

export const astryxLocales: Record<Locale, string> = {
  en: 'en',
  zh: 'zh-CN',
  th: 'th-TH',
  ar: 'ar-SA',
}

export function isLocale(value: string | null | undefined): value is Locale {
  return Boolean(value && (locales as readonly string[]).includes(value))
}

export function normalizeLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : defaultLocale
}

export function dirOf(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr'
}
