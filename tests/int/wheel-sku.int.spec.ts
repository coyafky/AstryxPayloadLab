// @vitest-environment node
import { describe, it, expect } from 'vitest'
import type { Payload } from 'payload'
import { matchRows, skuLine, type WheelSku } from '@/domain/procurement/wheelSku'
import { lineKey } from '@/domain/procurement/basket'
import { resolveItems } from '@/server/procurement/resolveItems'

const grey: WheelSku = {
  code: 'A',
  available: true,
  diameter: '19',
  widthJ: '8.5J',
  pcd: '5×114.3',
  offset: 35,
  finish: 'brushed-grey',
}
const black: WheelSku = { ...grey, code: 'B', pcd: '5×112', finish: 'matte-black' }
const off: WheelSku = { ...black, code: 'C', pcd: grey.pcd, available: false }
const product = {
  id: 9,
  name: 'Wheel',
  model: 'FW',
  moq: 4,
  facets: { material: '6061' },
  skus: [grey, black, off],
  searchText: 'wheel',
}
const payload = { find: async () => ({ docs: [product] }) } as unknown as Payload
const line = (s: WheelSku) => ({ productId: 9, locale: 'zh' as const, quantity: 4, ...skuLine(s) })
describe('wheel SKU', () => {
  it('requires all facets and search terms to match one available row', () => {
    expect(
      matchRows(product, { diameter: ['19'], pcd: [grey.pcd], finish: [black.finish] }, [], 'zh'),
    ).toBeNull()
    expect(matchRows(product, { pcd: [grey.pcd] }, ['哑光黑'], 'zh')).toBeNull()
    expect(
      matchRows(
        product,
        { material: ['6061'], pcd: [grey.pcd, black.pcd], finish: [black.finish] },
        [],
        'zh',
      )?.skus,
    ).toEqual([black])
    expect(matchRows({ ...product, skus: [off] }, {}, [], 'en')).toBeNull()
  })
  it('uses product and SKU identity independently of language', () => {
    expect(lineKey(line(grey))).not.toBe(lineKey(line(black)))
    expect(lineKey(line(grey))).toBe(lineKey({ ...line(grey), locale: 'th' }))
  })
  it('rebuilds authoritative details and rejects mixed, duplicate, missing and unavailable rows', async () => {
    const rows = await resolveItems(payload, [{ ...line(grey), skuSummary: 'wrong' }, line(black)])
    expect(rows?.map((r) => r.sku)).toEqual(['A', 'B'])
    expect(rows?.[0].specification).toContain('ET 35 · 拉丝灰')
    for (const invalid of [
      [line(off)],
      [{ ...line(grey), options: line(black).options }],
      [line(grey), line(grey)],
      [{ ...line(grey), quantity: 2 }],
      [{ ...line(grey), sku: undefined, options: [] }],
    ]) {
      expect(await resolveItems(payload, invalid)).toBeNull()
    }
  })
  it('keeps unconfigured products available for a general inquiry', async () => {
    const legacy = {
      find: async () => ({ docs: [{ ...product, skus: [] }] }),
    } as unknown as Payload
    expect(
      await resolveItems(legacy, [{ ...line(grey), options: [], sku: undefined }]),
    ).toHaveLength(1)
  })
})
