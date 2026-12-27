import { locales, type Locale } from '@/utilities/locales'
import { pagePath } from '@/utilities/pagePath'
import { codeRoutes, alternates } from '@/utilities/seoRoutes'

export const sources = ['pages', 'products', 'page-meta', 'posts'] as const
export type Source = (typeof sources)[number]
type Doc = {
  id: number
  slug?: string
  route?: string
  title?: string
  name?: string
  label?: string
  _status?: string
  meta?: { title?: string; description?: string; image?: number }
}
export function rowFor(source: Source, d: Doc, locale: Locale) {
  const key = (d.route || d.slug || '').trim()
  const blocked =
    !key ||
    key === '.' ||
    key === '..' ||
    (source === 'pages' && codeRoutes.includes(key)) ||
    (source === 'page-meta' && !codeRoutes.includes(key))
  const path = blocked
    ? ''
    : source === 'posts'
      ? '/posts/' + encodeURIComponent(key)
      : source === 'products'
        ? '/' + locale + '/products/' + encodeURIComponent(key)
        : pagePath(key, locale)
  return {
    source,
    locale,
    id: d.id,
    uid: [source, d.id, locale].join('-'),
    path,
    name: key || d.title || d.name || '#' + d.id,
    draft: d._status === 'draft',
    title: d.meta?.title?.trim() || '',
    description: d.meta?.description?.trim() || '',
    image: Boolean(d.meta?.image),
  }
}
export type Row = ReturnType<typeof rowFor>
export async function inventory(signal: AbortSignal) {
  const rows: Row[] = []
  for (const source of sources) {
    const groups = await Promise.all(
      (source === 'posts' ? ['en' as const] : locales).map(async (locale) => {
        const items: Row[] = []
        const query = new URLSearchParams({
          locale,
          depth: '0',
          'fallback-locale': 'none',
          limit: '100',
          sort: 'id',
        })
        if (source === 'pages' || source === 'posts') query.set('draft', 'true')
        for (const field of [
          'meta',
          source === 'page-meta' ? 'route' : 'slug',
          source === 'products' ? 'name' : source === 'page-meta' ? 'label' : 'title',
          ...(['pages', 'posts'].includes(source) ? ['_status'] : []),
        ])
          query.set('select[' + field + ']', 'true')
        for (let page = 1; ; page++) {
          const res = await fetch('/api/' + source + '?' + query + '&page=' + page, {
            signal,
            cache: 'no-store',
          })
          if (!res.ok) throw Error(source + ' HTTP ' + res.status)
          const batch = await res.json()
          items.push(...batch.docs.map((doc: Doc) => rowFor(source, doc, locale)))
          if (!batch.hasNextPage) return items
        }
      }),
    )
    rows.push(...groups.flat())
  }
  return rows
}
export function duplicates(rows: Row[]) {
  const byTitle = new Map<string, Row[]>()
  for (const r of rows) {
    if (!r.path || !r.title) continue
    const key = r.locale + ' ' + r.title.toLowerCase().replace(/\s+/g, ' ')
    byTitle.set(key, [...(byTitle.get(key) || []), r])
  }
  return new Set(
    [...byTitle.values()]
      .filter((group) => group.length > 1)
      .flat()
      .map((r) => r.uid),
  )
}
export function inspect(html: string, path: string, origin: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const content = (s: string) => doc.querySelector(s)?.getAttribute('content')?.trim() || ''
  const title = doc.querySelector('title')?.textContent?.trim() || ''
  const description = content('meta[name=description]')
  const image = content('meta[property="og:image"]')
  const canonical = doc.querySelector('link[rel=canonical]')?.getAttribute('href')
  const matches = (href: string | null | undefined, expected: string) => {
    try {
      return !!href && new URL(href, origin).href === new URL(expected, origin).href
    } catch {
      return false
    }
  }
  const expected = alternates(path)
  const languages = Object.entries(expected.languages || {})
    .filter(
      ([lang, url]) =>
        !matches(doc.querySelector('link[hreflang="' + lang + '"]')?.getAttribute('href'), url),
    )
    .map(([lang]) => lang)
  const h1s = Array.from(doc.querySelectorAll('h1'))
  const alt = doc.querySelectorAll('img:not([alt])').length
  const schema = new Set<string>()
  let invalid = 0
  function collect(value: unknown) {
    if (!value || typeof value !== 'object') return
    if (Array.isArray(value)) {
      value.forEach(collect)
      return
    }
    const obj = value as Record<string, unknown>
    for (const type of [obj['@type']].flat()) if (typeof type === 'string') schema.add(type)
    collect(obj['@graph'])
  }
  for (const el of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      collect(JSON.parse(el.textContent || ''))
    } catch {
      invalid++
    }
  }
  const issues = [
    !title && 'Title',
    !description && 'Description',
    !image && 'OG',
    (h1s.length !== 1 || !h1s[0]?.textContent?.trim()) && 'H1',
    alt && 'Alt',
    !matches(canonical, path) && 'Canonical',
    languages.length && 'hreflang',
    invalid && 'JSON-LD',
  ].filter(Boolean)
  return {
    title,
    description,
    image,
    canonical,
    languages,
    h1s: h1s.map((h) => h.textContent?.trim()),
    alt,
    schema: [...schema],
    issues,
    robots: content('meta[name=robots]'),
  }
}
export type Report = ReturnType<typeof inspect>
export async function scan(row: Row, signal: AbortSignal) {
  if (!row.path) throw Error('URL')
  const res = await fetch(row.path, {
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'manual',
    signal: AbortSignal.any([signal, AbortSignal.timeout(45000)]),
  })
  if (res.type === 'opaqueredirect') throw Error('Redirect')
  if (!res.ok) throw Error('HTTP ' + res.status)
  return inspect(await res.text(), row.path, location.origin)
}

// Read only the site's two registered sitemap endpoints, never arbitrary URLs from XML.
export async function sitemap(signal: AbortSignal) {
  async function locations(path: string) {
    const res = await fetch(path, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(25000)]),
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
    })
    if (!res.ok) throw Error('Sitemap HTTP ' + res.status)
    const xml = new DOMParser().parseFromString(await res.text(), 'application/xml')
    if (xml.querySelector('parsererror')) throw Error('Sitemap XML')
    return Array.from(xml.querySelectorAll('loc'), (el) => el.textContent?.trim() || '')
  }
  const index = await locations('/sitemap.xml')
  const files = ['/pages-sitemap.xml', '/posts-sitemap.xml'].filter((p) =>
    index.includes(location.origin + p),
  )
  if (!files.length) throw Error('Sitemap index')
  return new Set((await Promise.all(files.map(locations))).flat())
}
