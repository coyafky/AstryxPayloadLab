// @vitest-environment node
import { expect, it } from 'vitest'
import { entry } from '@/components/admin/translations/data'
import { candidates, warnings } from '@/components/admin/translations/translate'

it('only proposes missing, editable text in the chosen language', () => {
  const record = entry('products', {
    en: {
      name: 'Wheel',
      description: 'Forged wheel',
      specs: '[{"key":"PCD"}]',
      meta: { title: 'New wheel' },
    },
    th: { name: 'ล้อ', description: ' ' },
    ar: {},
    zh: {},
  })
  expect(candidates(record, 'en', 'th').map((r) => r.key)).toEqual(['description', 'meta.title'])
  expect(candidates(record, 'th', 'th')).toEqual([])
  expect(candidates(record, 'ar', 'zh')).toEqual([])
})
it('never creates unseen nested content during translation', () => {
  const record = entry('header', {
    en: { groups: [{ key: 'catalog', label: 'Catalog' }] },
    zh: {},
    ar: {},
    th: {},
  })
  expect(candidates(record, 'en', 'th')).toEqual([])
})
it('alerts reviewers to lost specifications and placeholders', () => {
  expect(warnings('FW-19 PCD 5×114.3 {name}', 'FW-19 PCD 5×110')).toEqual(['114.3', '{name}'])
  expect(warnings('Check https://example.com/1 and 20', '20 https://example.com/1')).toEqual([])
})

it('suggests wheel terminology without replacing translated text', async () => {
  const { glossary } = await import('@/components/admin/translations/translate')
  expect(glossary('Custom Forged Wheels', 'en', 'th')).toEqual(['forged wheel → ล้อฟอร์จ'])
  expect(glossary('询价', 'zh', 'ar')).toEqual(['询价 → طلب عرض سعر'])
})
