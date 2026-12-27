import { expect, it } from 'vitest'
import type { Campaign } from '@/payload-types'
import { matches, recentIds } from '@/components/buyer/model'

const activity = {
  enabled: true,
  source: 'Google',
  medium: 'cpc',
  campaign: 'spring',
  languages: ['zh'],
  targetPath: '/products',
  headline: '锻造轮毂',
  startsAt: '2026-01-01',
  endsAt: '2026-02-01',
} as Campaign
const query = new URLSearchParams('utm_source=google&utm_medium=CPC&utm_campaign=spring')
const now = Date.parse('2026-01-01')
it('matches only the configured audience and active period', () => {
  expect(matches(activity, 'zh', '/products', query, now)).toBe(true)
  expect(matches(activity, 'th', '/products', query, now)).toBe(false)
  expect(matches(activity, 'zh', '/', query, now)).toBe(false)
  expect(matches(activity, 'zh', '/products', query, now - 1)).toBe(false)
  expect(matches(activity, 'zh', '/products', query, Date.parse('2026-02-01'))).toBe(false)
  for (const change of [
    { enabled: false },
    { source: 'facebook' },
    { medium: 'social' },
    { campaign: 'winter' },
    { headline: '' },
  ])
    expect(matches({ ...activity, ...change }, 'zh', '/products', query, now)).toBe(false)
  for (const key of query.keys()) {
    const partial = new URLSearchParams(query)
    partial.delete(key)
    expect(matches(activity, 'zh', '/products', partial, now)).toBe(false)
  }
})
it('moves repeat visits to the front, rejects corrupt entries and bounds the list', () => {
  expect(recentIds([1, 2, 3, 2, '5', 0, -4, null], 2)).toEqual([2, 1, 3])
  expect(recentIds({})).toEqual([])
  expect(recentIds(Array.from({ length: 30 }, (_, i) => i + 1))).toHaveLength(13)
})
