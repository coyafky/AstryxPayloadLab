'use client'

import { Button } from '@astryxdesign/core/Button'
import Link from 'next/link'

import type { Locale } from '@/utilities/locales'
import { retryCopy } from './retryCopy'

export function RetryState({
  locale,
  onRetry,
  retryLabel,
  compact = false,
}: {
  locale: Locale
  onRetry: () => void
  retryLabel?: string
  compact?: boolean
}) {
  const copy = retryCopy[locale]
  return (
    <section
      role="alert"
      data-testid="module-error"
      className={
        compact
          ? 'grid gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4'
          : 'mx-auto my-10 grid w-full max-w-3xl gap-4 rounded-2xl border border-neutral-200 bg-white p-8'
      }
    >
      <h2 className="text-lg font-semibold text-neutral-950">{copy.title}</h2>
      <p className="text-sm leading-relaxed text-neutral-600">{copy.body}</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          label={retryLabel || copy.retry}
          variant="primary"
          onClick={onRetry}
          data-testid="module-retry"
        />
        {!compact && (
          <Link
            href={`/${locale}`}
            className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
          >
            {copy.home}
          </Link>
        )}
      </div>
    </section>
  )
}
