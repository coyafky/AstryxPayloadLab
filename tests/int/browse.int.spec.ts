import { expect, it } from 'vitest'
import { highlightParts } from '@/components/catalog/browse'
import { readResults, resultsSchema } from '@/components/catalog/resultsStorage'

it('highlights literal search terms while preserving punctuation and case', () => {
  expect(highlightParts('FW-19 · 8.5J (ET+)', ['fw-19', '8.5', '(et+)'])).toEqual([
    '',
    'FW-19',
    ' · ',
    '8.5',
    'J ',
    '(ET+)',
    '',
  ])
  expect(highlightParts('8x5J', ['8.5'])).toEqual(['8x5J'])
  expect(highlightParts('拉丝灰 · 色板', ['拉丝灰', '拉丝'])[1]).toBe('拉丝灰')
})
const state = {
  id: 'selection-1',
  category: 'forged-wheels',
  query: '19',
  sort: 'priceAsc',
  selected: { diameter: ['19'] },
  chosen: { 9: 'DEMO-FW19-GR' },
  compareIds: [9, 10],
  list: true,
  density: 3,
  auto: false,
  limit: 8,
  y: 731.5,
}
it('restores results only for the matching language and history entry', () => {
  const key = 'catalog.results.zh'
  try {
    sessionStorage.setItem(key, JSON.stringify(state))
    expect(readResults('zh', state.id)).toEqual(state)
    expect(readResults('ar', state.id)).toBeUndefined()
    expect(readResults('zh', 'another')).toBeUndefined()
    sessionStorage.setItem(key, '{')
    expect(readResults('zh', state.id)).toBeUndefined()
  } finally {
    sessionStorage.removeItem(key)
  }
})
it('rejects invalid display settings and oversized comparison lists', () => {
  for (const data of [
    { density: 7 },
    { limit: -2 },
    { selected: { diameter: 19 } },
    { compareIds: [1, 2, 3, 4, 5] },
  ])
    expect(resultsSchema.safeParse({ ...state, ...data }).success).toBe(false)
})
