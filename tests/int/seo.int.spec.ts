import { expect, it } from 'vitest'
import { duplicates, inspect, rowFor } from '@/components/admin/seo/audit'
import { alternates } from '@/utilities/seoRoutes'

it('recognizes code routes, the homepage and global posts', () => {
  expect(rowFor('pages', { id: 1, slug: 'products' }, 'en').path).toBe('')
  expect(rowFor('page-meta', { id: 2, route: 'products' }, 'zh').path).toBe('/zh/products')
  expect(rowFor('pages', { id: 3, slug: 'home' }, 'ar').path).toBe('/ar')
  expect(rowFor('posts', { id: 4, slug: 'abc' }, 'en').path).toBe('/posts/abc')
  expect(rowFor('products', { id: 1, slug: '../a' }, 'th').path).toBe('/th/products/..%2Fa')
})
it('checks duplicate titles across active sources within a locale', () => {
  const page = rowFor('pages', { id: 1, slug: 'home', meta: { title: 'A   B' } }, 'en')
  const product = rowFor('products', { id: 1, slug: 'rim', meta: { title: 'a b' } }, 'en')
  expect(duplicates([page, product, { ...page, uid: 'other', locale: 'zh' }])).toEqual(
    new Set([page.uid, product.uid]),
  )
})
it('reports missing attributes, malformed JSON-LD and incorrect links', () => {
  const report = inspect(
    '<title>Test</title><h1>A</h1><h1>B</h1><img alt=""><img><script type="application/ld+json">{</script>',
    '/th',
    'http://localhost:3000',
  )
  expect(report.alt).toBe(1)
  expect(report.issues).toEqual([
    'Description',
    'OG',
    'H1',
    'Alt',
    'Canonical',
    'hreflang',
    'JSON-LD',
  ])
})
it('reads server-rendered product metadata including alternate links', () => {
  const path = '/zh/products/fw-19'
  const links = Object.entries(alternates(path).languages!)
    .map(([lang, href]) => '<link rel="alternate" hreflang="' + lang + '" href="' + href + '">')
    .join('')
  const report = inspect(
    '<title>FW-19</title><meta name="description" content="Wheel"><meta property="og:image" content="/wheel.webp"><link rel="canonical" href="' +
      path +
      '">' +
      links +
      '<h1>FW-19</h1><script type="application/ld+json">{"@type":"Product"}</script>',
    path,
    'http://localhost:3000',
  )
  expect(report.issues).toEqual([])
  expect(report.schema).toEqual(['Product'])
})
