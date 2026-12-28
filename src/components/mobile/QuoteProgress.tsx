import type { Ref } from 'react'
import type { Locale } from '@/utilities/locales'
import type { BasketItem } from '@/domain/procurement/basket'
import { labels } from './copy'
export function QuoteProgress({
  ref,
  locale,
  step,
  items,
  product,
  quantity,
}: {
  ref: Ref<HTMLElement>
  locale: Locale
  step: number
  items?: BasketItem[]
  product: { name: string; sku?: { code: string } } | null
  quantity: number | null
}) {
  const m = labels[locale]
  return (
    <header
      className="grid scroll-mt-20 gap-3 outline-none"
      ref={ref}
      tabIndex={-1}
      data-testid="rfq-step"
    >
      <strong aria-live="polite">
        {step + 1} / 3　{[m.request, m.details, m.review][step]}
      </strong>
      <progress className="w-full accent-neutral-950" value={step + 1} max={3} />
      {step !== 1 && (
        <ul className="grid gap-1 text-sm">
          {items?.map((i, n) => (
            <li key={n}>
              {i.model || i.name} ·{' '}
              {i.skuSummary || i.sku || i.options.map((o) => o.value).join(' · ')} × {i.quantity}
            </li>
          ))}
          {product && (
            <li>
              {product.name} {product.sku?.code} {quantity && ' × ' + quantity}
            </li>
          )}
        </ul>
      )}
    </header>
  )
}
