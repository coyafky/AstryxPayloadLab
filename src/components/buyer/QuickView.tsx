'use client'
import { useState } from 'react'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { Button } from '@astryxdesign/core/Button'
import { VStack } from '@astryxdesign/core/Layout'
import { SkuPicker } from '@/components/catalog/SkuPicker'
import type { CatalogProduct } from '@/components/catalog/types'
import { catalogCopy } from '@/components/catalog/catalogCopy'
import { AddToBasket } from '@/components/basket/Basket'
import { skuLine, skuSummary, type WheelSku } from '@/utilities/wheelSku'
import { formatPriceRange } from '@/utilities/productFormat'
import { dirOf, type Locale } from '@/utilities/locales'
import { useBuyerTools } from './Settings'
import { remember } from './Recent'
import { copy } from './model'

export function QuickView({
  product: p,
  locale,
  sku,
  onSelect,
}: {
  product: CatalogProduct
  locale: Locale
  sku?: WheelSku
  onSelect: (code: string) => void
}) {
  const [open, setOpen] = useState(false)
  const tools = useBuyerTools()
  if (tools.quick === false) return null
  const c = catalogCopy[locale]
  const href =
    '/' + locale + '/products/' + p.slug + (sku ? '?sku=' + encodeURIComponent(sku.code) : '')
  return (
    <>
      <Button
        size="sm"
        variant="secondary"
        data-testid={'quick-' + p.id}
        label={tools.quickLabel || copy[locale].quick}
        onClick={() => {
          if (tools.recent !== false) remember(p.id)
          setOpen(true)
        }}
      />
      {open && (
        <Dialog isOpen={open} onOpenChange={setOpen} width="min(48rem, 94vw)" padding={5}>
          <VStack gap={4}>
            <DialogHeader
              title={p.name}
              subtitle={[p.categoryName, p.model].filter(Boolean).join(' · ')}
              onOpenChange={setOpen}
            />
            <section
              dir={dirOf(locale)}
              className="grid gap-5 sm:grid-cols-2"
              data-testid="quick-view"
            >
              <section>
                {p.imageUrl && (
                  <img
                    src={p.imageUrl}
                    alt={p.imageAlt}
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                )}
                <p className="mt-3 text-sm">{p.description}</p>
              </section>
              <VStack gap={3}>
                <strong className="text-xl">
                  {formatPriceRange(p.priceMin, p.priceMax, c.priceOnRequest)}
                </strong>
                <p className="text-sm">
                  {[c.moq(p.moq || 1), p.leadTime].filter(Boolean).join(' · ')}
                </p>
                {sku ? (
                  <SkuPicker current={sku} locale={locale} rows={p.skus} onChange={onSelect} />
                ) : (
                  p.highlights.map((h) => (
                    <p key={h.key}>
                      {h.label} · {h.value}
                    </p>
                  ))
                )}
                <Button label={c.viewDetails} href={href} />
                <AddToBasket
                  item={{
                    locale,
                    productId: p.id,
                    model: p.model,
                    name: p.name,
                    slug: p.slug,
                    moq: p.moq || 1,
                    quantity: p.moq || 1,
                    ...(sku
                      ? { ...skuLine(sku), skuSummary: skuSummary(sku, locale) }
                      : { options: [] }),
                  }}
                />
              </VStack>
            </section>
          </VStack>
        </Dialog>
      )}
    </>
  )
}
