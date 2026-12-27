import { isLocale, type Locale } from './locales'

export function siteHref(path: string, locale: Locale) {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  const first = path.split(/[/?#]/)[1]
  if (
    isLocale(first) ||
    ['posts', 'admin', 'api', 'sitemap.xml', 'media', 'robots.txt'].includes(first)
  )
    return path
  return '/' + locale + (path === '/' ? '' : path)
}
