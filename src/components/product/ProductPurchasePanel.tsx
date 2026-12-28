'use client'
import { Options } from '../mobile/Options'

import { StickyBar } from '@/components/buyer/StickyBar'
import { CatalogDownload } from '@/components/buyer/CatalogDownload'
import { useRouter } from 'next/navigation'
import { SkuPicker } from '@/components/catalog/SkuPicker'
import { skuLine, skuSummary, type WheelSku } from '@/domain/procurement/wheelSku'
import { AddToBasket } from '@/components/basket/Basket'
import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import { NumberInput } from '@astryxdesign/core/NumberInput'
import { CopyAction } from '@/components/feedback/Actions'
import { feedback } from '@/components/feedback/words'
import { useOptimistic, useTransition, useState } from 'react'

import type { Locale } from '@/utilities/locales'
import { formatPrice } from '@/utilities/productFormat'
import type { ProductCustomization, ProductVariantGroup } from '@/domain/procurement/productContent'

import { useContactProduct } from '@/components/floating/ProductContext'
import { productCopy } from './productCopy'

export type {
  ProductVariantOption,
  ProductVariantGroup,
  ProductCustomization,
} from '@/domain/procurement/productContent'

type ProductPurchasePanelProps = {
  image?: string
  imageSrcSet?: string | null
  specsText: string
  skus: WheelSku[]
  sku?: WheelSku
  slug: string
  locale: Locale
  productId: number | string
  productName: string
  model?: string | null
  priceMin?: number | null
  priceMax?: number | null
  moq: number
  soldCount: number
  leadTime?: string | null
  variants: ProductVariantGroup[]
  customizations: ProductCustomization[]
}

export function ProductPurchasePanel({
  image,
  imageSrcSet,
  sku: confirmed,
  specsText,
  skus,
  slug,
  locale,
  productId,
  productName,
  model,
  priceMin,
  priceMax,
  moq,
  soldCount,
  leadTime,
  variants,
  customizations,
}: ProductPurchasePanelProps) {
  const router = useRouter()
  const [sku, showSku] = useOptimistic(confirmed)
  const [pending, start] = useTransition()
  const f = feedback[locale]
  const copy = productCopy[locale]
  const [selections, setSelections] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const group of variants) {
      if (group.options[0]) initial[group.key] = group.options[0].label
    }
    return initial
  })
  const [quantity, setQuantity] = useState(moq > 0 ? moq : 1)

  useContactProduct({ id: productId, name: productName, model, moq, quantity, sku })
  const hasPrice = typeof priceMin === 'number' && typeof priceMax === 'number'
  const selectedSummary = variants
    .map((group) => selections[group.key])
    .filter(Boolean)
    .join(' · ')
  const rfqHref = `/${locale}/rfq?product=${encodeURIComponent(String(productId))}&quantity=${quantity}${sku ? '&sku=' + encodeURIComponent(sku.code) : ''}`
  const contactHref = `mailto:sales@meridian-demo.example?subject=${encodeURIComponent(productName)}`

  const select = (code: string) => {
    const row = skus.find((s) => s.code === code)
    if (!row) return
    const query = new URLSearchParams(location.search)
    query.set('sku', code)
    start(() => {
      showSku(row)
      router.replace('/' + locale + '/products/' + slug + '?' + query, { scroll: false })
    })
  }
  const item = {
    locale,
    productId: Number(productId),
    name: productName,
    slug,
    model: model || '',
    moq: moq || 1,
    quantity,
    ...(sku
      ? { ...skuLine(sku), skuSummary: skuSummary(sku, locale) }
      : { options: variants.map((g) => ({ key: g.key, value: selections[g.key] })) }),
  }
  const amount = (
    <NumberInput
      label={copy.info.quantityLabel}
      value={quantity}
      min={moq > 0 ? moq : 1}
      isIntegerOnly
      onChange={(value) => {
        if (typeof value === 'number' && Number.isFinite(value)) {
          setQuantity(Math.max(moq > 0 ? moq : 1, Math.floor(value)))
        }
      }}
    />
  )
  return (
    <div className="flex flex-col gap-5" data-testid="product-purchase-panel">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="success" label={copy.info.verifiedBadge} />
        <span className="text-xs text-neutral-500">{copy.info.sold(soldCount)}</span>
        <span className="text-xs text-neutral-400">·</span>
        <span className="text-xs text-neutral-500">{copy.info.noReviews}</span>
      </div>

      {hasPrice ? (
        <div className="flex flex-wrap items-baseline gap-2" data-testid="product-price">
          <span className="text-3xl font-semibold tracking-tight text-neutral-950">
            {formatPrice(priceMin)}
          </span>
          <span className="text-xl text-neutral-400">–</span>
          <span className="text-3xl font-semibold tracking-tight text-neutral-950">
            {formatPrice(priceMax)}
          </span>
          <span className="text-sm text-neutral-500">/ {copy.info.pieces}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-1 text-sm text-neutral-600">
        <p data-testid="product-moq">
          {copy.info.moqPrefix} <strong className="font-semibold text-neutral-900">{moq}</strong>{' '}
          {copy.info.pieces}
        </p>
        {leadTime ? (
          <p data-testid="product-lead-time">
            {copy.info.leadTimeLabel}:{' '}
            <strong className="font-semibold text-neutral-900">{leadTime}</strong>
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-4">
        {sku && <SkuPicker current={sku} rows={skus} locale={locale} onChange={select} />}
        {pending && <small role="status">{f.loading}…</small>}
        <section data-testid="copy-product" className="flex flex-wrap gap-2">
          {model && <CopyAction locale={locale} label={f.model} value={model} />}
          {(sku || specsText || selectedSummary) && (
            <CopyAction
              locale={locale}
              label={f.spec}
              value={
                sku
                  ? [model, sku.code, skuSummary(sku, locale)].filter(Boolean).join(' · ')
                  : [model, selectedSummary, specsText].filter(Boolean).join(' · ')
              }
            />
          )}
        </section>
        {variants.map((group) => (
          <div key={group.key} data-testid={`variant-group-${group.key}`}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {group.label}
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={group.label}>
              {group.options.map((option, index) => {
                const selected = selections[group.key] === option.label
                return (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={selected}
                    data-testid={`variant-${group.key}-${index}`}
                    onClick={() =>
                      setSelections((prev) => ({ ...prev, [group.key]: option.label }))
                    }
                    className={
                      selected
                        ? 'inline-flex items-center gap-2 rounded-lg border-2 border-neutral-900 bg-white px-3 py-2 text-sm font-medium text-neutral-950 shadow-sm'
                        : 'inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 hover:border-neutral-400'
                    }
                  >
                    {option.swatch ? (
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 rounded-full border border-black/10"
                        style={{ backgroundColor: option.swatch }}
                      />
                    ) : null}
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
        {selectedSummary ? (
          <p className="text-xs text-neutral-500" data-testid="selected-variants">
            {copy.info.selectedLabel} {selectedSummary}
          </p>
        ) : null}
      </div>

      <section className="max-w-48">{amount}</section>
      <Options
        image={image}
        imageSrcSet={imageSrcSet}
        spec={specsText}
        href={rfqHref}
        item={item}
        sku={sku}
        rows={skus}
        select={select}
        setQuantity={setQuantity}
      >
        {amount}
      </Options>

      <div className="flex flex-col gap-2.5">
        <AddToBasket item={item} />
        <Button
          href={rfqHref}
          label={copy.info.rfqCta}
          variant="primary"
          size="lg"
          width="100%"
          data-testid="pdp-rfq-cta"
        />
        <Button
          href={contactHref}
          label={copy.info.contactCta}
          variant="secondary"
          size="lg"
          width="100%"
          data-testid="pdp-contact-cta"
        />
        <CatalogDownload locale={locale} />
        <StickyBar
          locale={locale}
          href={rfqHref}
          title={model || productName}
          sku={sku?.code}
          quantity={quantity}
          cta={copy.info.rfqCta}
        />
        <p className="text-xs text-neutral-500">{copy.info.responseNote}</p>
      </div>

      {customizations.length > 0 ? (
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-1">
          <Collapsible trigger={copy.info.customizationTitle} defaultIsOpen>
            <div
              className="flex flex-col divide-y divide-neutral-200 pb-3"
              data-testid="customization-options"
            >
              {customizations.map((item) => (
                <div key={item.label} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-neutral-900">{item.label}</p>
                    <p className="text-xs text-neutral-500">{item.note}</p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-neutral-900">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          </Collapsible>
        </div>
      ) : null}
    </div>
  )
}
