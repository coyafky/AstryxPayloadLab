'use client'
import { useSyncExternalStore } from 'react'
export const phoneQuery = '(width < 48rem)'
function subscribe(fn: () => void) {
  const m = matchMedia(phoneQuery)
  m.addEventListener('change', fn)
  return () => m.removeEventListener('change', fn)
}
export function useMobile() {
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(phoneQuery).matches,
    () => false,
  )
}
