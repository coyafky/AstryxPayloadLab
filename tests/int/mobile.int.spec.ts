// @vitest-environment node
import { expect, it } from 'vitest'
import { optionRow, presets } from '@/domain/procurement/selection'
import { swipe } from '@/components/mobile/gestures'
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
const b: WheelSku = { ...a, code: 'B', pcd: '5×112', finish: 'matte-black' }
const c: WheelSku = { ...b, code: 'C', diameter: '20' }
const rows = [a, b, c, { ...b, code: 'D', pcd: a.pcd, available: false }]
it('switches the whole row while retaining earlier choices', () => {
  expect(optionRow(rows, a, 'pcd', b.pcd)).toBe(b)
  expect(optionRow(rows, a, 'diameter', '20')).toBe(c)
  expect(optionRow(rows, c, 'diameter', '19')).toBe(b)
})
it('never offers an unavailable finish or a mismatched PCD', () => {
  expect(optionRow(rows, a, 'finish', b.finish)).toBeUndefined()
  expect(optionRow(rows, c, 'pcd', a.pcd)).toBeUndefined()
})
it('includes MOQ once and skips smaller presets', () => {
  expect(presets(4)).toEqual([4, 20, 40, 100])
  expect(presets(24)).toEqual([24, 40, 100])
  expect(presets(200)).toEqual([200])
})
it('distinguishes horizontal swipes from scrolling and mirrors RTL', () => {
  expect(swipe(-80, 15, false)).toBe(true)
  expect(swipe(-80, 77, false)).toBe(false)
  expect(swipe(-30, 0, false)).toBe(false)
  expect(swipe(-80, 15, true)).toBe(false)
  expect(swipe(80, 15, true)).toBe(true)
})
