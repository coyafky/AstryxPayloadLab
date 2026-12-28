import { expect, it } from 'vitest'
import { frameCrop, seekFrame, validGridSize } from '@/blocks/Interaction/frames'
import { interactionBlocks } from '@/blocks/Interaction/config'

it('loops the turntable but stops at the ends of the assembly sequence', () => {
  expect(seekFrame(-1, 72, false)).toBe(71)
  expect(seekFrame(145, 72, false)).toBe(1)
  expect(seekFrame(24, 24, true)).toBe(23)
  expect(seekFrame(-2, 24, true)).toBe(0)
})
it('keeps a zoomed focus inside the selected atlas tile at the edges', () => {
  const sheet = { columns: 8, rows: 9 }
  expect(frameCrop(sheet, 8, 50, 50, 1)).toEqual({ left: 0, top: 1, size: 1 })
  expect(frameCrop(sheet, 71, 100, 0, 4)).toEqual({ left: 7.75, top: 8, size: 0.25 })
  expect(frameCrop(sheet, 0, 0, 100, 2)).toEqual({ left: 0, top: 0.5, size: 0.5 })
})
it('only accepts integer atlas dimensions and keeps media labels localized', () => {
  for (const value of [0, 2.25, 25, null]) expect(validGridSize(value)).not.toBe(true)
  expect(validGridSize(8)).toBe(true)
  const studio = interactionBlocks.find((b) => b.slug === 'wheelStudio')
  const fields = studio?.fields.filter((f) => f.type === 'array') ?? []
  expect(fields).toHaveLength(4)
  for (const field of fields)
    expect(field.fields.find((f) => 'name' in f && f.name === 'title')).toMatchObject({
      localized: true,
      required: true,
    })
})
