'use client'

import { useEffect, useRef, useState } from 'react'

import type { Locale } from '@/utilities/locales'
import { networkCopy } from './copy'

function subscribeOnline(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

export function NetworkStatus({ locale }: { locale: Locale }) {
  const [online, setOnline] = useState(true)
  const [recovered, setRecovered] = useState(false)
  const wasOffline = useRef(false)

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine)
    sync()
    return subscribeOnline(sync)
  }, [])

  useEffect(() => {
    if (!online) {
      wasOffline.current = true
      setRecovered(false)
      return
    }
    if (!wasOffline.current) return
    wasOffline.current = false
    setRecovered(true)
    const timer = setTimeout(() => setRecovered(false), 3500)
    return () => clearTimeout(timer)
  }, [online])

  if (online && !recovered) return null

  const copy = networkCopy[locale]
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="network-status"
      data-online={online ? 'true' : 'false'}
      className="pointer-events-none fixed inset-x-0 top-2 z-[70] flex justify-center px-4"
    >
      <p
        className={
          'max-w-xl rounded-full px-4 py-2 text-center text-xs font-medium shadow-lg ' +
          (online
            ? 'bg-neutral-900 text-white'
            : 'bg-amber-100 text-amber-950 ring-1 ring-amber-300')
        }
      >
        {online ? copy.restored : copy.offline}
      </p>
    </div>
  )
}
