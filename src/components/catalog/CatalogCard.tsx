'use client'

import { AddToBasket } from '@/components/basket/Basket'
import { QuickView } from '@/components/buyer/QuickView'
import type { CatalogProduct } from '@/domain/procurement/catalog'
import { skuFields, skuLine, skuSummary, type WheelSku } from '@/domain/procurement/wheelSku'
import type { Locale } from '@/utilities/locales'
import { formatPriceRange } from '@/utilities/productFormat'
import Link from 'next/link'
import { Highlight, ProductPhoto } from './BrowseControls'
import type { CatalogCopy } from './catalogCopy'
import { SkuPicker } from './SkuPicker'

function CompareIcon() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 4v16M15 4v16M4 8h5M15 8h5M4 16h5M15 16h5" />
    </svg>
  )
}

type CatalogCardProps = {
  product: CatalogProduct
  sku?: WheelSku
  locale: Locale
  copy: CatalogCopy
  tokens: string[]
  href: string
  resultId: string
  list: boolean
  inCompare: boolean
  previewOpen: boolean
  onPreviewChange: (open: boolean) => void
  onToggleCompare: () => void
  onChooseSku: (code: string) => void
}

export function CatalogCard({
  product,
  sku,
  locale,
  copy,
  tokens,
  href,
  resultId,
  list,
  inCompare,
  previewOpen,
  onPreviewChange,
  onToggleCompare,
  onChooseSku,
}: CatalogCardProps) {
  const highlights = product.highlights.filter(
    (row) => !sku || !skuFields.some((key) => key === row.key),
  )
  return (
    <article
      data-testid="catalog-card"
      data-model={product.model}
      data-category={product.categorySlug ?? ''}
      className={
        'flex min-w-0 overflow-hidden rounded-2xl border border-neutral-200 bg-white ' +
        (list ? 'flex-row' : 'flex-col')
      }
    >
      <ProductPhoto
        locale={locale}
        peek={() => onPreviewChange(true)}
        p={product}
        href={href}
        list={list}
        summary={[
          sku
            ? skuSummary(sku, locale)
            : highlights.map((h) => h.label + ' ' + h.value).join(' · '),
          product.moq ? copy.moq(product.moq) : '',
          product.leadTime,
        ]
          .filter(Boolean)
          .join(' · ')}
      />
      <section className="flex min-w-0 flex-1 flex-col gap-1 break-words p-3 sm:p-4">
        <small className="text-xs font-medium text-neutral-500">
          <Highlight
            value={[product.model, product.categoryName].filter(Boolean).join(' · ')}
            tokens={tokens}
          />
        </small>
        <h3 className="mt-2 text-sm font-semibold text-neutral-950">
          <Link href={href} className="hover:underline">
            <Highlight value={product.name} tokens={tokens} />
          </Link>
        </h3>
        {tokens.length > 0 && (
          <p data-testid="hit-context" className="line-clamp-3 text-xs text-neutral-600">
            <Highlight
              value={
                sku
                  ? [sku.code, skuSummary(sku, locale), sku.finish].join(' ')
                  : product.description
              }
              tokens={tokens}
            />
          </p>
        )}
        {sku && (
          <SkuPicker rows={product.skus} current={sku} locale={locale} onChange={onChooseSku} />
        )}
        {highlights.length > 0 ? (
          <dl className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-neutral-600">
            {highlights.map((row) => (
              <div key={row.key} className="inline-flex gap-1">
                <dt className="text-neutral-500">{row.label}</dt>
                <dd className="font-medium text-neutral-800">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-base font-semibold text-neutral-950">
            {formatPriceRange(product.priceMin, product.priceMax, copy.priceOnRequest)}
          </span>
          {typeof product.moq === 'number' ? (
            <span className="text-xs text-neutral-500">{copy.moq(product.moq)}</span>
          ) : null}
        </div>
        {product.leadTime ? (
          <p className="mt-1 text-xs text-neutral-500">{product.leadTime}</p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3">
          <Link
            href={href}
            className="text-xs font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
          >
            {copy.viewDetails}
          </Link>
          <button
            type="button"
            aria-pressed={inCompare}
            data-testid={`compare-toggle-${product.model || product.id}`}
            onClick={onToggleCompare}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              inCompare
                ? 'border-neutral-900 bg-neutral-900 text-white'
                : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400'
            }`}
          >
            <CompareIcon />
            {inCompare ? copy.compareAdded : copy.compareAdd}
          </button>
        </div>
        <QuickView
          open={previewOpen}
          setOpen={onPreviewChange}
          resultId={resultId}
          product={product}
          locale={locale}
          sku={sku}
          onSelect={onChooseSku}
        />
        <AddToBasket
          item={{
            locale,
            productId: product.id,
            name: product.name,
            slug: product.slug,
            model: product.model || '',
            moq: product.moq || 1,
            quantity: product.moq || 1,
            ...(sku ? { ...skuLine(sku), skuSummary: skuSummary(sku, locale) } : { options: [] }),
          }}
        />
      </section>
    </article>
  )
}
