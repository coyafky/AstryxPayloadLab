import { advance, idle, touch, type Visit } from '@/domain/journey'

const key = 'meridian.visit.v1'
const choice = key + '.choice'
export function preference() {
  try {
    return sessionStorage.getItem(choice)
  } catch {
    return 'no'
  }
}
export function decide(allow: boolean) {
  try {
    sessionStorage.setItem(choice, allow ? 'yes' : 'no')
    if (allow) record()
    else {
      sessionStorage.removeItem(key)
      sessionStorage.removeItem('meridian.recent.v1')
    }
    window.dispatchEvent(new Event('journey-choice'))
  } catch {}
}
export function visit(): Visit | undefined {
  try {
    if (preference() !== 'yes') return
    const stored = JSON.parse(sessionStorage.getItem(key) || 'null') as Visit | null
    const last = stored?.events.at(-1)
    if (stored?.consent && last && Date.now() - last.at <= idle) return stored
    sessionStorage.removeItem(key)
  } catch {}
}
export function record(productId?: number) {
  try {
    if (preference() !== 'yes') return
    const at = Date.now()
    const first = touch(new URL(location.href), document.referrer, at)
    if (!first.path) return
    const next = advance(visit(), first, {
      at,
      path: first.path,
      kind: productId ? 'basket' : 'view',
      productId,
    })
    sessionStorage.setItem(key, JSON.stringify(next))
  } catch {}
}
export function finishVisit() {
  try {
    sessionStorage.removeItem(key)
  } catch {}
}
