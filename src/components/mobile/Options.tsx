'use client'
import { useOptions } from './PanelContext'
import { useEffect, type ReactNode } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Sheet, useMobile } from './Sheet'
import { labels } from './copy'
import { dimensions, optionRow, presets } from '@/domain/procurement/selection'
import { finishLabel, type WheelSku } from '@/domain/procurement/wheelSku'
import { AddToBasket } from '../basket/Basket'
import type { BasketItem } from '@/domain/procurement/basket'
import dynamic from 'next/dynamic'
const SpecCard = dynamic(() => import('./SpecCard').then((m) => m.SpecCard), { ssr: false })
export function Options({
  item,
  sku,
  rows,
  image,
  imageSrcSet,
  spec,
  select,
  setQuantity,
  children,
  href,
}: {
  item: BasketItem
  sku?: WheelSku
  rows: WheelSku[]
  image?: string
  imageSrcSet?: string | null
  spec: string
  select: (code: string) => void
  setQuantity: (value: number) => void
  children: ReactNode
  href: string
}) {
  const [panel, show] = useOptions()
  const { locale, moq, quantity } = item,
    t = labels[locale],
    mobile = useMobile()
  useEffect(() => () => show(null), [show, mobile, item.productId])
  if (!mobile) return null
  const title = panel === 'card' ? t.card : t.choose
  return (
    <>
      <section className="grid grid-cols-2 gap-2">
        <Button label={t.choose} onClick={() => show('pick')} />
        <Button data-testid="spec-card" label={t.card} onClick={() => show('card')} />
      </section>
      <Sheet
        isOpen={!!panel}
        onOpenChange={(v) => {
          if (!v) show(null)
        }}
        label={title}
        padding={5}
      >
        <section
          className="grid gap-4"
          dir={locale === 'ar' ? 'rtl' : 'ltr'}
          data-testid="mobile-picker"
        >
          <header className="flex items-center justify-between gap-2">
            <strong>
              {item.model || item.name} · {title}
            </strong>
            <Button label={t.close} size="sm" onClick={() => show(null)} />
          </header>
          {panel === 'card' ? (
            <SpecCard item={item} image={image} spec={spec} />
          ) : (
            <>
              {sku && (
                <>
                  <section className="flex items-center gap-3 rounded-xl bg-neutral-100 p-3">
                    {image && (
                      <img
                        src={image}
                        srcSet={imageSrcSet || undefined}
                        sizes="64px"
                        loading="lazy"
                        decoding="async"
                        className="size-16 rounded-lg object-contain"
                        alt=""
                      />
                    )}
                    <p className="text-sm">
                      <strong>{sku.code}</strong>
                      <br />
                      {item.skuSummary}
                    </p>
                  </section>
                  {dimensions.map((key, i) => {
                    const values = [...new Set(rows.map((r) => r[key]))]
                    if (
                      values.length < 2 ||
                      (i > 2 &&
                        new Set(
                          rows
                            .filter((row) => dimensions.slice(0, i).every((k) => row[k] === sku[k]))
                            .map((row) => row[key]),
                        ).size < 2)
                    )
                      return null
                    return (
                      <fieldset key={key} className="flex flex-wrap gap-2">
                        <legend className="mb-2 text-xs font-semibold text-neutral-600">
                          {
                            [
                              'Ø',
                              'PCD',
                              { zh: '表面处理', en: 'Finish', th: 'สี', ar: 'اللون' }[locale],
                              'J',
                              'ET',
                            ][i]
                          }
                        </legend>
                        {values.map((value) => {
                          const next = optionRow(rows, sku, key, value)
                          return (
                            <button
                              key={value}
                              type="button"
                              data-testid={'select-' + key + '-' + value}
                              className="min-h-11 rounded-xl border border-neutral-200 px-3 text-sm font-medium aria-pressed:bg-neutral-950 aria-pressed:text-white disabled:opacity-30 disabled:line-through"
                              aria-pressed={value === sku[key]}
                              disabled={!next}
                              onClick={() => next && select(next.code)}
                            >
                              {key === 'finish'
                                ? finishLabel(value as WheelSku['finish'], locale)
                                : value}
                              {key === 'diameter' && '″'}
                            </button>
                          )
                        })}
                      </fieldset>
                    )
                  })}
                </>
              )}
              {!sku && item.options.length > 0 && (
                <p>{item.options.map((o) => o.value).join(' · ')}</p>
              )}
              {children}
              <section className="flex flex-wrap gap-2">
                {presets(moq).map((n) => (
                  <Button
                    key={n}
                    label={String(n)}
                    data-testid={'preset-' + n}
                    variant={quantity === n ? 'primary' : 'secondary'}
                    onClick={() => setQuantity(n)}
                  />
                ))}
              </section>
              <footer className="sticky bottom-0 grid gap-2 border-t border-neutral-200 bg-white py-2">
                <AddToBasket item={item} onAdded={() => show(null)} />
                <section className="grid grid-cols-2 gap-2">
                  <Button label={t.card} onClick={() => show('card')} />
                  <Button variant="primary" label={t.quote} href={href} />
                </section>
              </footer>
            </>
          )}
        </section>
      </Sheet>
    </>
  )
}
