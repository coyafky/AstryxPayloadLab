'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

import { normalizeLocale } from '@/utilities/locales'
import { RetryState } from './RetryState'

export function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  const pathname = usePathname()
  const locale = normalizeLocale(pathname.split('/')[1])

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6">
      <RetryState locale={locale} onRetry={retry} />
    </main>
  )
}
