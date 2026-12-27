// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest'
import { coverage, entry, patch, saveLocale } from '@/components/admin/translations/data'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('counts only gaps with a source translation, including non-English originals', () => {
  const page = entry('pages', {
    en: { title: 'Home' },
    zh: { title: '首页', meta: { description: '说明' } },
    th: { title: ' ' },
    ar: {},
  })
  expect(coverage(page.rows, 'th')).toEqual({ count: 0, missing: 2 })
  expect(coverage(page.rows, 'en')).toEqual({ count: 1, missing: 1 })
})

it('matches reordered navigation by destination and preserves sibling data', () => {
  const a = { href: '/a', title: 'A' },
    b = { href: '/b', title: 'B' }
  const en = { groups: [{ key: 'main', items: [a, b] }] },
    th = { groups: [{ key: 'main', items: [b, a] }] }
  const { rows } = entry('header', { en, zh: {}, th, ar: {} })
  const cell = rows.find((row) => row.cells.en?.text === 'A')!.cells.th!
  expect(patch('header', th, [{ cell, value: 'ใหม่' }])).toEqual({
    groups: [{ key: 'main', items: [b, { href: '/a', title: 'ใหม่' }] }],
  })
  expect(th.groups[0].items[1].title).toBe('A')
})

it('writes page text to a draft without resubmitting the layout', () => {
  const doc = { slug: 'home', publishedAt: '2026-01-01', layout: [{}] }
  expect(patch('pages', doc, [{ cell: { path: ['title'], text: '' }, value: '首页' }])).toEqual({
    slug: 'home',
    publishedAt: doc.publishedAt,
    _status: 'draft',
    title: '首页',
  })
})

it('stops before writing if the live field changed', async () => {
  const request = vi.fn(async () => Response.json({ title: '新版' }))
  vi.stubGlobal('fetch', request)
  const page = entry('pages', { en: { id: 2 }, zh: { title: '原版' }, th: {}, ar: {} })
  await expect(saveLocale('pages', page, 'zh', { title: '修改' }, 'conflict')).rejects.toThrow(
    'conflict',
  )
  expect(request).toHaveBeenCalledTimes(1)
  expect(request).toHaveBeenCalledWith(
    '/api/pages/2?depth=0&fallback-locale=none&locale=zh&draft=true',
    expect.anything(),
  )
})
