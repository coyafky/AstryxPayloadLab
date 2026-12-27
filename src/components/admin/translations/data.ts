import { locales, type Locale } from '@/utilities/locales'
import type { Source } from './labels'

type Doc = Record<string, unknown>
export type Cell = { path: string[]; text: string }
export type Row = { key: string; cells: Partial<Record<Locale, Cell>> }
export type Entry = { id: string; name: string; docs: Record<Locale, Doc>; rows: Row[] }
export type Changes = Partial<Record<Locale, Record<string, string>>>
const fields: Record<Source, string[]> = {
  pages: ['title', 'meta.title', 'meta.description'],
  products: [
    'name',
    'description',
    'meta.title',
    'meta.description',
    'keywords',
    'applications',
    'leadTime',
    'variants',
    'specs',
    'customizations',
  ],
  'product-categories': [
    'name',
    'description',
    'attributes.*.label',
    'attributes.*.group',
    'attributes.*.helpText',
    'attributes.*.options.*.label',
  ],
  'page-meta': ['meta.title', 'meta.description'],
  'site-settings': ['brand', 'tagline', 'company', 'address', 'hours'],
  header: [
    'requestQuote',
    'navLabel',
    'languageLabel',
    'groups.*.label',
    'groups.*.items.*.title',
    'groups.*.items.*.description',
    'groups.*.featured.title',
    'groups.*.featured.description',
    'groups.*.featured.linkLabel',
  ],
  footer: [
    'description',
    'standardsLabel',
    'groupsLabel',
    'groups.*.title',
    'groups.*.links.*.label',
    'cta.eyebrow',
    'cta.heading',
    'cta.body',
    'cta.replyNote',
    'cta.primary',
    'cta.secondary',
    'contact.title',
    'contact.emailLabel',
    'contact.phoneLabel',
    'contact.addressLabel',
    'contact.hoursLabel',
    'external.title',
    'external.note',
    'external.opensInNewTab',
    'external.channels.*.label',
    'external.channels.*.description',
    'legal.note',
    'legal.label',
    'legal.links.*.label',
  ],
  'buyer-tools': ['recentTitle', 'quickLabel', 'stickyLabel', 'downloadLabel', 'downloadIntro'],
  campaigns: ['headline', 'body', 'cta'],
  'floating-tools': [
    'label',
    'tools.*.label',
    'tools.*.message',
    'tools.*.subject',
    'tools.*.caption',
    'tools.*.chat.message',
  ],
}
export const structured = new Set(['variants', 'specs', 'customizations'])
export const isGlobal = (s: Source) =>
  ['site-settings', 'header', 'footer', 'floating-tools', 'buyer-tools'].includes(s)
export function nativeLink(source: Source, id: string, locale: Locale) {
  return (
    '/admin/' +
    (isGlobal(source) ? 'globals/' + source : 'collections/' + source + '/' + id) +
    '?locale=' +
    locale
  )
}
function endpoint(source: Source, locale: Locale, id = '') {
  const path = isGlobal(source) ? 'globals/' + source : source + (id ? '/' + id : '')
  return (
    '/api/' +
    path +
    '?depth=0&fallback-locale=none&locale=' +
    locale +
    (source === 'pages' ? '&draft=true' : '')
  )
}
async function request(url: string, init?: RequestInit) {
  const response = await fetch(url, { cache: 'no-store', ...init })
  const data = await response.json()
  if (!response.ok) throw new Error(data.errors?.[0]?.message || response.statusText)
  return data
}
async function loadLocale(source: Source, locale: Locale, signal: AbortSignal) {
  const url = endpoint(source, locale)
  if (isGlobal(source)) return [await request(url, { signal })] as Doc[]
  const docs: Doc[] = []
  for (let page = 1; ; page++) {
    const batch = await request(url + '&limit=100&sort=id&page=' + page, { signal })
    docs.push(...batch.docs)
    if (!batch.hasNextPage) return docs
  }
}
function rowsFor(source: Source, docs: Record<Locale, Doc>) {
  const rows = new Map<string, Row>()
  for (const pattern of fields[source]) {
    for (const lang of locales) {
      function visit(node: unknown, parts: string[], path: string[], keys: string[]) {
        if (!parts.length) {
          const key = keys.join('.')
          const row = rows.get(key) ?? { key, cells: {} as Row['cells'] }
          row.cells[lang] = { path, text: typeof node === 'string' ? node : '' }
          rows.set(key, row)
          return
        }
        const [field, ...rest] = parts
        if (field === '*') {
          if (!Array.isArray(node)) return
          const seen = new Map<string, number>()
          node.forEach((child, i) => {
            // Pair language-specific menus by their semantic keys, never by translated text.
            const name = String(
              child.key || child.value || child.platform || child.href || child.blockType || i + 1,
            )
            const n = (seen.get(name) ?? 0) + 1
            seen.set(name, n)
            visit(child, rest, [...path, String(i)], [...keys, n === 1 ? name : name + ' #' + n])
          })
          return
        }
        const obj = node as Doc | undefined
        if (
          obj?.blockType &&
          ![
            'label',
            ...((
              { whatsapp: ['message'], email: ['subject'], qrCode: ['caption', 'chat'] } as Record<
                string,
                string[]
              >
            )[String(obj.blockType)] ?? []),
          ].includes(field)
        )
          return
        visit(obj?.[field], rest, [...path, field], [...keys, field])
      }
      visit(docs[lang], pattern.split('.'), [], [])
    }
  }
  return [...rows.values()]
}
export function entry(source: Source, docs: Record<Locale, Doc>): Entry {
  const d = docs.en
  return {
    id: String(d.id),
    name: String(d.slug || d.model || d.route || d.name || source),
    docs,
    rows: rowsFor(source, docs),
  }
}
export async function load(source: Source, signal: AbortSignal) {
  const sets = await Promise.all(locales.map((l) => loadLocale(source, l, signal)))
  const maps = sets.map((set) => new Map(set.map((d) => [d.id, d])))
  return sets[0].map((d) => {
    const docs = {} as Record<Locale, Doc>
    locales.forEach((l, i) => {
      const item = maps[i].get(d.id)
      if (!item) throw new Error('Document changed. Reload.')
      docs[l] = item
    })
    return entry(source, docs)
  })
}
export function filled(text?: string) {
  return Boolean(text?.trim() && text.trim() !== '[]')
}
export function coverage(rows: Row[], locale: Locale) {
  let count = 0,
    missing = 0
  for (const row of rows) {
    if (filled(row.cells[locale]?.text)) count++
    else if (locales.some((l) => filled(row.cells[l]?.text))) missing++
  }
  return { count, missing }
}
export function patch(source: Source, doc: Doc, changes: { cell: Cell; value: string }[]) {
  const data: Doc = {}
  for (const {
    cell: { path },
    value,
  } of changes) {
    const root = path[0]
    if (path.length === 1) {
      data[root] = value
      continue
    }
    if (!(root in data)) data[root] = structuredClone(doc[root] ?? {})
    let node = data[root] as Doc
    for (const part of path.slice(1, -1)) {
      node[part] ??= {}
      node = node[part] as Doc
    }
    node[path[path.length - 1]] = value
  }
  if (source === 'pages') {
    data._status = 'draft'
    data.slug = doc.slug
    data.publishedAt = doc.publishedAt
  }
  return data
}
export async function saveLocale(
  source: Source,
  record: Entry,
  locale: Locale,
  changes: Record<string, string>,
  conflict: string,
) {
  const url = endpoint(source, locale, record.id)
  const fresh: Doc = await request(url)
  const current = entry(source, { ...record.docs, [locale]: fresh })
  const edits = Object.entries(changes).map(([key, value]) => {
    const before = record.rows.find((r) => r.key === key)?.cells[locale]
    const cell = current.rows.find((r) => r.key === key)?.cells[locale]
    if (!before || !cell || before.text !== cell.text) throw new Error(conflict)
    return { cell, value }
  })
  await request(url, {
    method: isGlobal(source) ? 'POST' : 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch(source, fresh, edits)),
  })
  return (await request(url)) as Doc
}
