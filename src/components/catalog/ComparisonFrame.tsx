import type { ReactNode } from 'react'
import type { Locale } from '@/utilities/locales'
import { labels } from '../mobile/copy'
export function ComparisonFrame({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <section className="comparison mt-5">
      <label className="inline-flex items-center gap-2 py-2 text-sm font-medium">
        <input type="checkbox" data-testid="diff-only" className="size-5 accent-neutral-950" />
        {labels[locale].differences}
      </label>
      <p className="match-note">{labels[locale].same}</p>
      <section
        className="mt-6 overflow-x-auto rounded-2xl border border-neutral-200 bg-white"
        data-testid="compare-table-wrap"
      >
        {children}
      </section>
    </section>
  )
}
