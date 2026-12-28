// @vitest-environment node
import { expect, it } from 'vitest'
import { batchPlan, matrixRows, type MatrixProduct } from '@/domain/procurement/skuMatrix'
import { resolveItems } from '@/server/procurement/resolveItems'
import type { Payload } from 'payload'
import type { WheelSku } from '@/domain/procurement/wheelSku'

const a: WheelSku = {
  code: 'A',
  available: true,
  diameter: '19',
  widthJ: '8.5J',
  pcd: '5×114.3',
  offset: 35,
  finish: 'brushed-grey',
}
const b: WheelSku = { ...a, code: 'B', finish: 'matte-black', offset: 42 }
const off = { ...b, code: 'OFF', available: false, offset: 35 }
const product: MatrixProduct = {
  skus: [a, b, off],
  name: 'Wheel',
  productId: 9,
  locale: 'zh',
  slug: 'wheel',
  model: 'FW',
  moq: 4,
}
const qty = (A: string, B = '') => new Map(Object.entries({ A, B, OFF: '20' }))
it('keeps offsets separate, hides unavailable combinations and retains codes sharing a cell', () => {
  const grid = matrixRows([...product.skus, { ...a, code: 'C' }])
  expect(grid.rows).toHaveLength(2)
  expect(grid.finishes).toEqual(['brushed-grey', 'matte-black'])
  expect(grid.rows[0][1].has('matte-black')).toBe(false)
  expect(grid.rows[0][1].get('brushed-grey')?.map((s) => s.code)).toEqual(['A', 'C'])
})
it('rejects an invalid batch without partially updating the basket', () => {
  for (const v of ['2', '-1', '4.5', '1e2', '1000001', 'abc']) {
    const plan = batchPlan(product, qty('8', v), [])
    expect(plan.invalid.has('B')).toBe(true)
    expect(plan.next).toBeNull()
  }
  expect(batchPlan(product, qty('', '0'), []).next).toBeNull()
})
it('merges matching codes and keeps other products intact, within both limits', () => {
  const first = batchPlan(product, qty('8'), []).next!
  const other = { ...first[0], productId: 10 }
  const plan = batchPlan(product, qty('4', '12'), [other, ...first])
  expect(plan.next?.map((i) => i.quantity)).toEqual([8, 12, 12])
  expect(first[0].quantity).toBe(8)
  expect(plan.units).toBe(16)
  expect(batchPlan(product, qty('1000000'), first).overLimit).toBe(true)
  expect(
    batchPlan(
      product,
      qty('4'),
      Array.from({ length: 100 }, (_, i) => ({ ...other, productId: 20 + i })),
    ).next,
  ).toBeNull()
})
it('passes full SKU details through the RFQ and PDF validator', async () => {
  const lines = batchPlan(product, qty('4', '12'), []).next
  const payload = { find: async () => ({ docs: [{ ...product, id: 9 }] }) } as unknown as Payload
  const valid = await resolveItems(payload, lines)
  expect(valid?.map((l) => [l.sku, l.quantity])).toEqual([
    ['A', 4],
    ['B', 12],
  ])
})
