'use client'
import { swipe } from '@/components/mobile/gestures'
import { labels } from '@/components/mobile/copy'
import { useMobile } from '@/components/mobile/Sheet'
import { describe, reorder } from '@/components/feedback/model'
import { feedback } from '@/components/feedback/words'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { Button } from '@astryxdesign/core/Button'
import { NumberInput } from '@astryxdesign/core/NumberInput'
import { useBasket } from '@/components/basket/Basket'
import { basketCopy } from '@/domain/procurement/basketCopy'
import { lineKey, maxQuantity, total } from '@/domain/procurement/basket'
import { dirOf, type Locale } from '@/utilities/locales'
import { RfqForm } from '@/components/rfq/RfqForm'
import { rfqCopy } from '@/components/rfq/copy'

export function BasketView({ locale }: { locale: Locale }) {
  const { items, ready, save, volatile, dismiss } = useBasket()
  const f = feedback[locale]
  const dragging = useRef<{ key: string; items: typeof items } | null>(null)
  const [target, aim] = useState(-1)
  const stop = () => {
    dragging.current = null
    aim(-1)
  }
  function move(from: number, to: number) {
    if (!busy && from !== to) save(reorder(items, from, to))
    stop()
  }
  const mobile = useMobile()
  const finger = useRef<{ x: number; y: number; key: string } | null>(null)
  const [revealed, reveal] = useState('')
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
      {!ready ? (
        <section className="h-48">
          <Skeleton />
        </section>
      ) : !items.length ? (
        !reference && (
          <section
            data-testid="basket-empty"
            className="grid justify-items-center gap-5 rounded-2xl border border-dashed border-neutral-300 py-12"
          >
            <h2 className="text-xl font-semibold">{t.empty}</h2>
            <Button href={'/' + locale + '/products'} label={t.browse} variant="primary" />
            <a className="underline" href={'/' + locale + '/rfq'}>
              {f.rfq}
            </a>
          </section>
        )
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
            {items.map((item, index) => (
              <article
                key={lineKey(item)}
                data-row={index}
                onTouchStart={(e) => {
                  finger.current = null
                  if (
                    !mobile ||
                    busy ||
                    e.touches.length !== 1 ||
                    (e.target as HTMLElement).closest('input,button,a')
                  )
                    return
                  const { clientX: x, clientY: y } = e.touches[0]
                  finger.current = { x, y, key: lineKey(item) }
                }}
                onTouchCancel={() => {
                  finger.current = null
                }}
                onTouchEnd={(e) => {
                  const pt = finger.current
                  finger.current = null
                  if (!pt || busy || pt.key !== lineKey(item)) return
                  const { clientX: x, clientY: y } = e.changedTouches[0]
                  if (swipe(x - pt.x, y - pt.y, locale === 'ar')) reveal(pt.key)
                  else if (Math.abs(x - pt.x) > 24) reveal('')
                }}
                className={
                  'grid gap-3 border-b pb-5 ' +
                  (target === index ? 'rounded-lg bg-neutral-100 ring-2 ring-neutral-500' : '')
                }
                data-testid="basket-row"
              >
                {mobile && revealed === lineKey(item) && (
                  <aside
                    data-testid="swipe-delete"
                    className="flex items-center justify-end gap-2 rounded-xl bg-red-50 p-3"
                  >
                    <Button label={labels[locale].close} onClick={() => reveal('')} />
                    <Button
                      label={t.remove}
                      variant="destructive"
                      isDisabled={busy}
                      onClick={() => {
                        reveal('')
                        save(
                          items.filter((i) => i !== item),
                          { locale, label: describe(item, locale), removed: true },
                        )
                      }}
                    />
                  </aside>
                )}
                {items.length > 1 && (
                  <nav className="flex items-center gap-2" aria-label={item.model + ' ' + f.drag}>
                    <button
                      type="button"
                      data-testid="drag-row"
                      aria-label={f.drag + ' ' + item.model}
                      title={f.drag}
                      disabled={busy}
                      className="touch-none cursor-grab select-none rounded-lg bg-neutral-100 px-3 py-2 text-sm font-medium active:cursor-grabbing"
                      onPointerDown={(e) => {
                        if (!e.isPrimary || e.button !== 0) return
                        dragging.current = { key: lineKey(item), items }
                        aim(index)
                        e.currentTarget.setPointerCapture(e.pointerId)
                      }}
                      onPointerMove={(e) => {
                        if (!dragging.current) return
                        if (e.clientY < 90) scrollBy(0, -15)
                        else if (e.clientY > innerHeight - 70) scrollBy(0, 15)
                        const el = document
                          .elementFromPoint(e.clientX, e.clientY)
                          ?.closest<HTMLElement>('[data-row]')
                        aim(el ? Number(el.dataset.row) : -1)
                      }}
                      onPointerUp={(e) => {
                        const d = dragging.current
                        const el = document
                          .elementFromPoint(e.clientX, e.clientY)
                          ?.closest<HTMLElement>('[data-row]')
                        if (el && d?.items === items && d.key === lineKey(item))
                          move(index, Number(el.dataset.row))
                        else stop()
                      }}
                      onPointerCancel={stop}
                      onLostPointerCapture={stop}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                          e.preventDefault()
                          move(index, index + (e.key === 'ArrowUp' ? -1 : 1))
                        }
                      }}
                    >
                      ⠿　{index + 1} / {items.length}
                    </button>
                    <Button
                      size="sm"
                      label="↑"
                      aria-label={f.up}
                      isDisabled={busy || !index}
                      onClick={() => move(index, index - 1)}
                    />
                    <Button
                      size="sm"
                      label="↓"
                      aria-label={f.down}
                      isDisabled={busy || index === items.length - 1}
                      onClick={() => move(index, index + 1)}
                    />
                  </nav>
                )}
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
                    !item.options.length && !item.sku ? t.pending : '',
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
                    data-testid="basket-remove"
                    onClick={() => {
                      reveal('')
                      save(
                        items.filter((i) => i !== item),
                        { locale, label: describe(item, locale), removed: true },
                      )
                    }}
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
            onBusy={(v) => {
              if (v) dismiss()
              setBusy(v)
            }}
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
