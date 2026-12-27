import { normalizeLocale } from './locales'

export function pagePath(slug: string, locale?: string) {
  const prefix = '/' + normalizeLocale(locale)
  return slug === 'home' ? prefix : prefix + '/' + encodeURIComponent(slug)
}
