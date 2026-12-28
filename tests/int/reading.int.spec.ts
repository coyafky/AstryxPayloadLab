import { expect, it } from 'vitest'
import { readingBlocks } from '@/blocks/Reading/config'

const story = readingBlocks.find((b) => b.slug === 'interactiveStory')!
const entries = story.fields.find((f) => f.type === 'array')!
it('shares the reading layout across languages while keeping its text editable per language', () => {
  const mode = story.fields.find((f) => f.type === 'select')
  expect(mode?.options).toHaveLength(8)
  expect(entries.localized).toBeFalsy()
  for (const key of ['title', 'detail'])
    expect(entries.fields.find((f) => 'name' in f && f.name === key)).toMatchObject({
      localized: true,
      required: true,
    })
})
it('checks visual links and images without requiring them for technical explanations', () => {
  const destination = entries.fields.find((f) => 'name' in f && f.name === 'destination')
  if (destination?.type !== 'text') throw Error('Missing link')
  const check = destination.validate as (v: string) => true | string
  for (const value of [
    'https://example.com',
    '//example.com',
    '/\\example.com',
    'javascript:void(0)',
  ])
    expect(check(value)).not.toBe(true)
  expect(check('/products?category=forged-wheels')).toBe(true)
  const validate = entries.validate as unknown as (
    v: unknown[],
    ctx: { siblingData: { mode: string } },
  ) => true | string
  expect(validate([{}], { siblingData: { mode: 'disclosure' } })).toBe(true)
  expect(validate([{ image: 1 }], { siblingData: { mode: 'navigation' } })).not.toBe(true)
  expect(
    validate([{ image: 1, destination: '/products' }], { siblingData: { mode: 'navigation' } }),
  ).toBe(true)
  expect(validate([{}], { siblingData: { mode: 'bento' } })).not.toBe(true)
})
it('requires public context for numeric claims', () => {
  const metrics = readingBlocks.find((b) => b.slug === 'readingMetrics')
  expect(metrics?.fields.find((f) => 'name' in f && f.name === 'source')).toMatchObject({
    required: true,
    localized: true,
  })
})
