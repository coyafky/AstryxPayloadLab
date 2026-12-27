'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@astryxdesign/core/Button'
import { NumberInput } from '@astryxdesign/core/NumberInput'
import { useBasket } from '@/components/basket/Basket'
import { basketCopy } from '@/components/basket/copy'
import { lineKey, maxQuantity, total } from '@/components/basket/model'
import { dirOf, type Locale } from '@/utilities/locales'
import { RfqForm } from '../RfqForm'
import { rfqCopy } from '../copy'

export function BasketView({ locale }: { locale: Locale }) {
  const { items, ready, save, volatile } = useBasket()
  const [reference, setReference] = useState('')
  const [busy, setBusy] = useState(false)
  const t = basketCopy[locale],
    copy = rfqCopy[locale]
  return (
    <section className="container py-10 md:py-16" dir={dirOf(locale)} lang={locale}>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">{t.title}</h1>
        <Button href={`/${locale}/products`} label={t.browse} variant="secondary" />
      </header>
      {volatile && <p role="alert">{t.storage}</p>}
      {reference && (
        <section
          role="status"
          data-testid="rfq-success"
          className="grid gap-3 rounded-xl border p-6"
        >
          <h2 className="text-xl font-semibold">{copy.successTitle}</h2>
          <p>{copy.successBody}</p>
          <p>
            {copy.reference} <strong data-testid="rfq-reference">{reference}</strong>
          </p>
        </section>
      )}
      {!ready ? null : !items.length ? (
        !reference && <p className="py-12 text-center">{t.empty}</p>
      ) : (
        <section className="grid items-start gap-8 lg:grid-cols-2">
          <section className="grid min-w-0 gap-5">
            <p>{t.intro}</p>
            <header className="flex flex-wrap justify-between gap-3 rounded-xl bg-neutral-100 p-4 font-semibold text-neutral-900">
              <p>
                {t.lines} · {items.length}
              </p>
              <p data-testid="basket-total">
                {t.total} · {total(items)}
              </p>
            </header>
            {items.map((item) => (
              <article
                key={lineKey(item)}
                className="grid gap-3 border-b pb-5"
                data-testid="basket-row"
              >
                <h2 className="text-lg font-semibold">
                  <Link
                    className="hover:underline"
                    href={`/${locale}/products/${encodeURIComponent(item.slug)}${item.sku ? '?sku=' + encodeURIComponent(item.sku) : ''}`}
                  >
                    {item.name}
                  </Link>
                </h2>
                <p className="text-sm opacity-75">
                  {[
                    item.sku || item.model,
                    ...(item.skuSummary ? [item.skuSummary] : item.options.map((o) => o.value)),
                    !item.options.length ? t.pending : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <footer className="flex flex-wrap items-end justify-between gap-3">
                  <NumberInput
                    label={t.qty + ' (MOQ ' + item.moq + ')'}
                    value={item.quantity}
                    min={item.moq}
                    max={maxQuantity}
                    isDisabled={busy}
                    isIntegerOnly
                    hasNumberSteppers
                    onChange={(value) => {
                      if (
                        value !== null &&
                        Number.isInteger(value) &&
                        value >= item.moq &&
                        value <= maxQuantity
                      )
                        save(items.map((i) => (i === item ? { ...item, quantity: value } : i)))
                    }}
                  />
                  <Button
                    label={t.remove}
                    variant="secondary"
                    isDisabled={busy}
                    onClick={() => save(items.filter((i) => i !== item))}
                  />
                </footer>
              </article>
            ))}
          </section>
          <RfqForm
            items={items}
            locale={locale}
            copy={copy}
            product={null}
            onBusy={setBusy}
            onSubmitted={(ref) => {
              setReference(ref)
              save([])
            }}
          />
        </section>
      )}
    </section>
  )
}
