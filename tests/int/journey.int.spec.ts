import { afterEach, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'
import { advance, idle, safePath, touch, type Visit } from '@/components/journey/model'
import { decide, record, visit, finishVisit } from '@/components/journey/session'
import { attribution } from '@/app/api/rfq/journey'
const now = Date.now()
const first = touch(
  new URL(
    'https://example.org/th/products?utm_source=google&utm_campaign=wholesale&email=a@example.org&utm_content=b@example.org',
  ),
  'https://example.net/r?session=abc',
  now,
)
const start = advance(undefined, first, { at: now, path: '/th/products', kind: 'view' })
afterEach(() => {
  sessionStorage.clear()
  vi.useRealTimers()
})

it('limits source metadata and removes referrer paths, submission queries and private URLs', () => {
  expect(first).toMatchObject({
    referrer: 'example.net',
    path: '/th/products',
    source: 'google',
    campaign: 'wholesale',
  })
  expect(first.content).toBeUndefined()
  expect(safePath('/th/rfq?email=a@example.org')).toBe('/th/rfq')
  expect(safePath('/admin/users')).toBe('')
  expect(
    touch(new URL('https://example.org/en'), 'https://example.org/en/products', now).referrer,
  ).toBeUndefined()
})
it('honors opt-in, withdrawal and successful RFQ reset', () => {
  history.replaceState(null, '', '/en/products?utm_source=facebook')
  record()
  expect(visit()).toBeUndefined()
  decide(true)
  expect(visit()?.first.source).toBe('facebook')
  record(9)
  expect(visit()?.events.at(-1)?.kind).toBe('basket')
  finishVisit()
  expect(visit()).toBeUndefined()
  record()
  decide(false)
  record()
  expect(visit()).toBeUndefined()
})
it('preserves first touch through navigation, bounds events and expires stale visits', () => {
  let current = start
  for (let i = 1; i < 62; i++)
    current = advance(
      current,
      { path: '/en', at: now + i },
      { path: '/en/products/' + i, kind: 'view', at: now + i },
    )
  expect(current.events).toHaveLength(50)
  expect(current.first).toEqual(first)
  const later = now + idle + 100
  expect(
    advance(current, { path: '/zh', at: later }, { at: later, kind: 'view', path: '/zh' }).first
      .path,
  ).toBe('/zh')
})
it('resolves products from the catalog, ignores fake IDs and keeps the submission separate', async () => {
  const data: Visit = {
    ...start,
    events: [
      ...start.events,
      { kind: 'view', path: '/th/products/fw-19', productId: 12, at: now },
      { kind: 'basket', path: '/th/products/fw-19', productId: 9, at: now },
    ],
  }
  const payload = {
    find: vi
      .fn()
      .mockResolvedValue({ docs: [{ id: 9, slug: 'fw-19', model: 'FW-19', name: 'Forged' }] }),
  } as unknown as Payload
  const result = await attribution(payload, data, now)
  expect(result.trafficSource).toBe('google')
  expect(result.journey?.events.map((x) => x.productId)).toEqual([undefined, 9, 9])
  expect(result.journey?.events.map((x) => x.kind)).toEqual(['view', 'view', 'basket'])
  expect(payload.find).toHaveBeenCalledOnce()
})
it('discards unconsented, expired and invalid tracking without throwing', async () => {
  const payload = { find: vi.fn() } as unknown as Payload
  for (const raw of [
    undefined,
    { ...start, consent: false },
    { ...start, events: Array(51).fill(start.events[0]) },
    { ...start, events: [{ path: '/admin', kind: 'view', at: now }] },
  ])
    expect(await attribution(payload, raw, now)).toEqual({})
  expect(await attribution(payload, start, now + idle + 1)).toEqual({})
  expect(payload.find).not.toHaveBeenCalled()
})
