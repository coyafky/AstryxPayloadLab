export const limit = 50
export const idle = 30 * 60 * 1000
export type Step = { at: number; path: string; kind: 'view' | 'basket'; productId?: number }
export type Touch = {
  path: string
  at: number
  referrer?: string
  source?: string
  medium?: string
  campaign?: string
  term?: string
  content?: string
}
export type Visit = { consent: true; first: Touch; events: Step[] }
export type Journey = { first: Touch; events: (Step & { model?: string; name?: string })[] }
export function safePath(input: unknown) {
  if (typeof input !== 'string') return ''
  const path = input.split(/[?#]/, 1)[0].replace(/\/$/, '')
  return path.length <= 250 && /^\/(?:en|zh|th|ar|posts)(?:\/[\p{L}\p{N}_-]+){0,3}$/u.test(path)
    ? path
    : ''
}
export function campaignText(value: unknown) {
  if (typeof value !== 'string') return undefined
  const s = value.trim()
  return /^[\p{L}\p{M}\p{N} ._+~()-]{1,96}$/u.test(s) && !/[0-9]{9,}/.test(s) ? s : undefined
}
export function domain(value: unknown) {
  return typeof value === 'string' &&
    value.length <= 180 &&
    /^(?![\d.]+$)(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(value)
    ? value.toLowerCase()
    : undefined
}
export function touch(url: URL, referrer: string, at: number): Touch {
  let ref: string | undefined
  try {
    const r = new URL(referrer)
    if (r.origin !== url.origin) ref = domain(r.hostname)
  } catch {}
  const utm = (k: string) => campaignText(url.searchParams.get('utm_' + k))
  return {
    path: safePath(url.pathname),
    at,
    referrer: ref,
    source: utm('source'),
    medium: utm('medium'),
    campaign: utm('campaign'),
    term: utm('term'),
    content: utm('content'),
  }
}
export function advance(prev: Visit | undefined, first: Touch, event: Step): Visit {
  const last = prev?.events.at(-1)
  if (!prev || !last || event.at - last.at > idle || event.at < last.at)
    return { consent: true, first, events: [event] }
  if (
    event.kind === 'view' &&
    last.kind === 'view' &&
    event.path === last.path &&
    event.at - last.at < 2000
  )
    return prev
  return { ...prev, events: [...prev.events, event].slice(-limit) }
}
