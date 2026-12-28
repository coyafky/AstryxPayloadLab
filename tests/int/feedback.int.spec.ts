import { expect, it } from 'vitest'
import {
  describe as lineLabel,
  draftShape,
  reorder,
  shareURL,
  validUnits,
} from '@/components/feedback/model'
import type { BasketItem } from '@/domain/procurement/basket'
const wheel: BasketItem = {
  productId: 9,
  model: 'FW-19',
  name: 'Forged wheel',
  slug: 'fw-19',
  locale: 'en',
  sku: 'DEMO-FW19-GR',
  skuSummary: '19" × 8.5J · PCD 5×114.3 · ET 35 · Brushed grey',
  options: [],
  moq: 4,
  quantity: 24,
}
it('identifies the newly added finish and quantity rather than a merged total', () => {
  expect(lineLabel(wheel)).toBe('FW-19 · Brushed grey · 24 pcs')
  expect(
    lineLabel({ ...wheel, skuSummary: undefined, options: [{ key: 'colour', value: 'Bronze' }] }),
  ).toContain('Bronze')
})
it('keeps the active SKU and removes attribution and private result identifiers', () => {
  const url = 'https://example.com/en/products/fw-19?sku=old&from=local&utm_campaign=promo#fragment'
  expect(shareURL(url, 'DEMO-A+B')).toBe('https://example.com/en/products/fw-19?sku=DEMO-A%2BB')
  expect(shareURL(url)).toBe('https://example.com/en/products/fw-19')
})
it('moves an entire line in either direction and leaves the original list intact', () => {
  const original = [wheel, { ...wheel, sku: 'second' }, { ...wheel, sku: 'third' }]
  const moved = reorder(original, 0, 2)
  expect(moved.map((i) => i.sku)).toEqual(['second', 'third', wheel.sku])
  expect(reorder(moved, 2, 0)).toEqual(original)
  expect(reorder(original, 0, -1)).toBe(original)
  expect(reorder(original, 2, 3)).toBe(original)
})
it('rejects invalid quantities, enforces SKU minimums and permits an unspecified general quantity', () => {
  expect(validUnits(null)).toBe(true)
  expect(validUnits(4, 4)).toBe(true)
  for (const n of [0, 3, 3.25, 1000001, null]) expect(validUnits(n, 4)).toBe(false)
})
it('only restores known form fields, never the bot trap, visit or basket', () => {
  const values = {
    name: 'Demo',
    email: 'demo@example.com',
    company: '',
    country: '',
    phone: '',
    quantity: 24,
    message: 'Sample request',
  }
  expect(draftShape.parse({ ...values, website: 'test', visit: {}, items: [] })).toEqual(values)
  expect(draftShape.safeParse({ ...values, quantity: 'bad' }).success).toBe(false)
})
