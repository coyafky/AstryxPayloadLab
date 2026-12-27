import { expect, it } from 'vitest'
import { trustBlocks } from '@/blocks/Trust/config'

it('exposes ten distinct blocks with a shared order and translated content', () => {
  expect(new Set(trustBlocks.map((b) => b.slug)).size).toBe(10)
  for (const block of trustBlocks) {
    const items = block.fields.find((f) => 'name' in f && f.name === 'items')
    if (items?.type !== 'array') throw Error(block.slug)
    expect(items.minRows).toBe(1)
    expect(items.localized).toBeFalsy()
    expect(items.fields.find((f) => 'name' in f && f.name === 'title')).toMatchObject({
      localized: true,
      required: true,
    })
  }
})
it('allows optional HTTPS verification and rejects credentials and unsafe schemes', () => {
  const items = trustBlocks
    .find((b) => b.slug === 'certificationGallery')
    ?.fields.find((f) => f.type === 'array')
  if (items?.type !== 'array') throw Error('missing items')
  const field = items.fields.find((f) => 'name' in f && f.name === 'verify')
  if (field?.type !== 'text' || !field.validate) throw Error('missing validation')
  const validate = field.validate as (value: string) => true | string
  for (const url of ['', 'https://example.org/check?id=1']) expect(validate(url)).toBe(true)
  for (const url of [
    'http://example.org',
    'https://name:pass@example.org',
    'javascript:alert(1)',
    'broken',
  ])
    expect(validate(url)).not.toBe(true)
})
