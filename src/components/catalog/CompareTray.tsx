'use client'

import type { CatalogProduct } from '@/domain/procurement/catalog'
import { MAX_COMPARE } from '@/domain/procurement/catalogQuery'
import Link from 'next/link'
import type { CatalogCopy } from './catalogCopy'

type CompareTrayProps = {
  copy: CatalogCopy
  products: CatalogProduct[]
  compareIds: number[]
  compareHref: string
  message: string
  onToggle: (id: number) => void
  onClear: () => void
}

export function CompareTray({
  copy,
  products,
  compareIds,
  compareHref,
  message,
  onToggle,
  onClear,
}: CompareTrayProps) {
  return (
    <>
      {compareIds.length > 0 ? (
        <div
          role="region"
          aria-label={copy.compareTrayLabel}
          data-testid="compare-tray"
          className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-3 shadow-xl md:rounded-full"
        >
          <span className="text-sm font-medium text-neutral-900" data-testid="compare-count">
            {copy.compareSelected(compareIds.length, MAX_COMPARE)}
          </span>
          <section className="flex flex-wrap gap-1">
            {compareIds.map((id) => (
              <button
                type="button"
                className="cursor-pointer rounded-lg bg-neutral-100 px-2 py-1 text-xs"
                key={id}
                onClick={() => onToggle(id)}
              >
                {products.find((p) => p.id === id)?.model || id} ×
              </button>
            ))}
          </section>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClear}
              data-testid="compare-clear"
              className="rounded-lg px-2.5 py-1.5 text-xs text-neutral-600 hover:text-neutral-900"
            >
              {copy.compareClear}
            </button>
            <Link
              href={compareHref}
              data-testid="compare-open"
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
            >
              {copy.compareOpen(compareIds.length)}
            </Link>
          </div>
        </div>
      ) : null}
      {message ? (
        <p
          role="status"
          data-testid="compare-limit-message"
          className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900 shadow-lg"
        >
          {message}
        </p>
      ) : null}
    </>
  )
}
