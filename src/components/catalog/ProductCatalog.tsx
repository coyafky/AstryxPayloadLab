'use client'

import { QuickView } from '@/components/buyer/QuickView'
import { Recent } from '@/components/buyer/Recent'
import { CatalogDownload } from '@/components/buyer/CatalogDownload'
import { SkuPicker } from './SkuPicker'
import { matchRows, skuLine, skuSummary, skuFields, skuValues } from '@/utilities/wheelSku'
import { AddToBasket } from '@/components/basket/Basket'
import { Badge } from '@astryxdesign/core/Badge'
import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

import type { Locale } from '@/utilities/locales'
import { formatPriceRange } from '@/utilities/productFormat'

import { catalogCopy } from './catalogCopy'
import type { CatalogCategory, CatalogProduct, FacetGroup } from './types'

const MAX_COMPARE = 4

type SortKey = 'recommended' | 'priceAsc' | 'priceDesc' | 'moqAsc'

type ProductCatalogProps = {
  locale: Locale
  products: CatalogProduct[]
  categories: CatalogCategory[]
  initialCategory?: string | null
}

function mergedFacets(categories: CatalogCategory[]): FacetGroup[] {
  const byKey = new Map<string, FacetGroup>()
  for (const category of categories) {
    for (const facet of category.facets) {
      const existing = byKey.get(facet.key)
      if (!existing) {
        byKey.set(facet.key, {
          key: facet.key,
          label: facet.label,
          options: facet.options.map((option) => ({ ...option })),
        })
        continue
      }
      for (const option of facet.options) {
        const previous = existing.options.find((entry) => entry.value === option.value)
        if (previous) previous.count += option.count
        else existing.options.push({ ...option })
      }
    }
  }
  return [...byKey.values()]
}

function tokensOf(query: string): string[] {
  return query
    .toLowerCase()
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean)
}

function priceSortValue(product: CatalogProduct): number {
  if (typeof product.priceMin === 'number') return product.priceMin
  if (typeof product.priceMax === 'number') return product.priceMax
  return Number.POSITIVE_INFINITY
}

function moqSortValue(product: CatalogProduct): number {
  return typeof product.moq === 'number' ? product.moq : Number.POSITIVE_INFINITY
}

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

function FiltersPanel({
  facets,
  selected,
  copy,
  onToggle,
}: {
  facets: FacetGroup[]
  selected: Record<string, string[]>
  copy: (typeof catalogCopy)[Locale]
  onToggle: (key: string, value: string) => void
}) {
  return (
    <div className="space-y-5" data-testid="catalog-filters-panel">
      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
        {copy.filtersTitle}
      </p>
      {facets.length === 0 ? (
        <p className="text-sm text-neutral-500">—</p>
      ) : (
        facets.map((facet) => (
          <fieldset key={facet.key} data-facet-group={facet.key} className="border-0 p-0">
            <legend className="mb-2 text-sm font-medium text-neutral-900">{facet.label}</legend>
            <div className="flex flex-wrap gap-3">
              {facet.options.map((option) => {
                const active = (selected[facet.key] ?? []).includes(option.value)
                return (
                  <label
                    key={option.value}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                      active
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={active}
                      onChange={() => onToggle(facet.key, option.value)}
                      data-testid={`facet-${facet.key}`}
                      data-facet-key={facet.key}
                      data-facet-value={option.value}
                    />
                    <span>{option.label}</span>
                    <span className={active ? 'text-neutral-300' : 'text-neutral-400'}>
                      ({option.count})
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))
      )}
    </div>
  )
}

export function ProductCatalog({
  locale,
  products,
  categories,
  initialCategory = null,
}: ProductCatalogProps) {
  const copy = catalogCopy[locale]
  const validInitial =
    initialCategory && categories.some((category) => category.slug === initialCategory)
      ? initialCategory
      : null

  const [category, setCategory] = useState<string | null>(validInitial)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('recommended')
  const [selected, setSelected] = useState<Record<string, string[]>>({})
  const [compareIds, setCompareIds] = useState<number[]>([])
  const [compareMessage, setCompareMessage] = useState('')
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)')
    const sync = () => setIsMobile(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  const tokens = useMemo(() => tokensOf(query), [query])

  const categoryFacets = useMemo(() => {
    if (category) return categories.find((entry) => entry.slug === category)?.facets ?? []
    return mergedFacets(categories)
  }, [categories, category])

  const [chosen, setChosen] = useState<Record<number, string>>({})
  const scope = useMemo(
    () => products.filter((p) => !category || category === p.categorySlug),
    [products, category],
  )
  // Count products, not SKU rows. Ignore only the facet being counted.
  const facets = useMemo(
    () =>
      categoryFacets.map((facet) => {
        const counts = new Map<string, number>()
        const others = { ...selected, [facet.key]: [] }
        for (const product of scope) {
          const match = matchRows(product, others, tokens, locale)
          if (!match) continue
          const key = skuFields.find((key) => key === facet.key)
          const values =
            key && match.skus.length
              ? match.skus.map((row) => skuValues(row)[key])
              : [match.facets[facet.key]]
          for (const value of new Set(values))
            if (value !== undefined) counts.set(value, (counts.get(value) ?? 0) + 1)
        }
        return {
          ...facet,
          options: facet.options.map((option) => ({
            ...option,
            count: counts.get(option.value) ?? 0,
          })),
        }
      }),
    [categoryFacets, scope, selected, tokens, locale],
  )

  const filtered = useMemo(() => {
    const rows = scope.flatMap((product) => {
      const match = matchRows(product, selected, tokens, locale)
      return match ? [match] : []
    })
    if (sort === 'recommended') return rows
    const sorted = [...rows]
    if (sort === 'priceAsc') sorted.sort((a, b) => priceSortValue(a) - priceSortValue(b))
    if (sort === 'priceDesc') sorted.sort((a, b) => priceSortValue(b) - priceSortValue(a))
    if (sort === 'moqAsc') sorted.sort((a, b) => moqSortValue(a) - moqSortValue(b))
    return sorted
  }, [scope, selected, sort, tokens, locale])

  const selectedCount = Object.values(selected).reduce((total, values) => total + values.length, 0)
  const hasActiveFilters = Boolean(category) || query.trim().length > 0 || selectedCount > 0

  function toggleFacet(key: string, value: string) {
    setSelected((previous) => {
      const current = previous[key] ?? []
      const next = current.includes(value)
        ? current.filter((entry) => entry !== value)
        : [...current, value]
      return { ...previous, [key]: next }
    })
  }

  function selectCategory(slug: string | null) {
    setCategory(slug)
    setSelected({})
  }

  function clearAll() {
    setCategory(null)
    setQuery('')
    setSelected({})
  }

  function toggleCompare(id: number) {
    if (compareIds.includes(id)) {
      setCompareIds(compareIds.filter((entry) => entry !== id))
      setCompareMessage('')
      return
    }
    if (compareIds.length >= MAX_COMPARE) {
      setCompareMessage(copy.compareLimit(MAX_COMPARE))
      return
    }
    setCompareIds([...compareIds, id])
    setCompareMessage('')
  }

  const compareHref = `/${locale}/compare?ids=${compareIds.join(',')}`

  const filtersNode = (
    <FiltersPanel facets={facets} selected={selected} copy={copy} onToggle={toggleFacet} />
  )

  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 pb-28 md:px-6 lg:py-10"
      data-testid="catalog-page"
    >
      <Breadcrumbs label={copy.breadcrumbLabel} className="mb-5">
        <BreadcrumbItem href={`/${locale}`}>{copy.home}</BreadcrumbItem>
        <BreadcrumbItem isCurrent>{copy.products}</BreadcrumbItem>
      </Breadcrumbs>

      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          {copy.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
          {copy.heading}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 md:text-base">{copy.intro}</p>
      </header>

      <section className="mt-4"><CatalogDownload locale={locale}/></section>
      {/* Toolbar: search, sort */}
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="w-full max-w-md">
          <label htmlFor="catalog-search" className="sr-only">
            {copy.searchLabel}
          </label>
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.searchPlaceholder}
            data-testid="catalog-search"
            className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="catalog-sort" className="text-xs text-neutral-500">
            {copy.sortLabel}
          </label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            data-testid="catalog-sort"
            className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-500"
          >
            <option value="recommended">{copy.sorts.recommended}</option>
            <option value="priceAsc">{copy.sorts.priceAsc}</option>
            <option value="priceDesc">{copy.sorts.priceDesc}</option>
            <option value="moqAsc">{copy.sorts.moqAsc}</option>
          </select>
        </div>
      </div>

      {/* Category tabs */}
      <div
        className="mt-4 flex flex-wrap items-center gap-2"
        role="group"
        aria-label={copy.categoryLabel}
        data-testid="catalog-categories"
      >
        <button
          type="button"
          aria-pressed={category === null}
          data-testid="catalog-category-all"
          onClick={() => selectCategory(null)}
          className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
            category === null
              ? 'border-neutral-900 bg-neutral-900 text-white'
              : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
          }`}
        >
          {copy.allCategories}
          <span
            className={category === null ? 'ms-1.5 text-neutral-300' : 'ms-1.5 text-neutral-400'}
          >
            {products.length}
          </span>
        </button>
        {categories.map((entry) => {
          const active = category === entry.slug
          const count = products.filter((product) => product.categorySlug === entry.slug).length
          return (
            <button
              key={entry.slug}
              type="button"
              aria-pressed={active}
              data-testid={`catalog-category-${entry.slug}`}
              onClick={() => selectCategory(entry.slug)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
                active
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
              }`}
            >
              {entry.name}
              <span className={active ? 'ms-1.5 text-neutral-300' : 'ms-1.5 text-neutral-400'}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
        {/* Filters: collapsible on mobile/tablet, static sidebar on desktop */}
        <aside className="min-w-0">
          {isMobile ? (
            <div className="rounded-2xl border border-neutral-200 bg-white px-4">
              <Collapsible
                trigger={
                  <span className="flex items-center gap-2 text-sm font-medium text-neutral-900">
                    {copy.filtersToggle}
                    {selectedCount > 0 ? (
                      <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] text-white">
                        {copy.filtersSelected(selectedCount)}
                      </span>
                    ) : null}
                  </span>
                }
                defaultIsOpen={false}
                data-testid="catalog-filters-collapsible"
              >
                <div className="pb-4">{filtersNode}</div>
              </Collapsible>
            </div>
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 lg:sticky lg:top-24">
              {filtersNode}
            </div>
          )}
        </aside>

        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p
              className="text-sm text-neutral-600"
              aria-live="polite"
              data-testid="catalog-results-count"
            >
              {copy.results(filtered.length)}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearAll}
                data-testid="catalog-clear"
                className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
              >
                {copy.clearFilters}
              </button>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div
              data-testid="catalog-empty"
              className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-10 text-center"
            >
              <h2 className="text-base font-semibold text-neutral-950">{copy.emptyTitle}</h2>
              <p className="mt-2 text-sm text-neutral-600">{copy.emptyBody}</p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900 hover:border-neutral-500"
              >
                {copy.clearFilters}
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => {
                const sku =
                  product.skus.find((s) => s.code === chosen[product.id]) ?? product.skus[0]
                const href =
                  `/${locale}/products/${product.slug}` +
                  (sku ? '?sku=' + encodeURIComponent(sku.code) : '')
                const highlights = product.highlights.filter(
                  (row) => !sku || !skuFields.some((key) => key === row.key),
                )
                const inCompare = compareIds.includes(product.id)
                return (
                  <article
                    key={product.id}
                    data-testid="catalog-card"
                    data-model={product.model}
                    data-category={product.categorySlug ?? ''}
                    className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white"
                  >
                    <Link href={href} className="block">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.imageAlt || product.name}
                          className="aspect-[4/3] w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="aspect-[4/3] w-full bg-neutral-100" />
                      )}
                    </Link>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {product.model ? <Badge variant="info" label={product.model} /> : null}
                        {product.categoryName ? <Badge label={product.categoryName} /> : null}
                      </div>
                      <h3 className="mt-2 text-sm font-semibold text-neutral-950">
                        <Link href={href} className="hover:underline">
                          {product.name}
                        </Link>
                      </h3>
                      {sku && (
                        <SkuPicker
                          rows={product.skus}
                          current={sku}
                          locale={locale}
                          onChange={(code) =>
                            setChosen((prev) => ({ ...prev, [product.id]: code }))
                          }
                        />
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
                          {formatPriceRange(
                            product.priceMin,
                            product.priceMax,
                            copy.priceOnRequest,
                          )}
                        </span>
                        {typeof product.moq === 'number' ? (
                          <span className="text-xs text-neutral-500">{copy.moq(product.moq)}</span>
                        ) : null}
                      </div>
                      {product.leadTime ? (
                        <p className="mt-1 text-xs text-neutral-500">{product.leadTime}</p>
                      ) : null}
                      <div className="mt-auto flex items-center justify-between gap-2 border-t border-neutral-100 pt-3">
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
                          onClick={() => toggleCompare(product.id)}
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
                        product={product}
                        locale={locale}
                        sku={sku}
                        onSelect={(code) => setChosen((prev) => ({ ...prev, [product.id]: code }))}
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
                          ...(sku
                            ? { ...skuLine(sku), skuSummary: skuSummary(sku, locale) }
                            : { options: [] }),
                        }}
                      />
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <Recent locale={locale}/>
      {/* Compare tray */}
      {compareIds.length > 0 ? (
        <div
          role="region"
          aria-label={copy.compareTrayLabel}
          data-testid="compare-tray"
          className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-3 shadow-xl md:rounded-full"
        >
          <span className="text-sm font-medium text-neutral-900" data-testid="compare-count">
            {copy.compareSelected(compareIds.length, MAX_COMPARE)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCompareIds([])
                setCompareMessage('')
              }}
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
      {compareMessage ? (
        <p
          role="status"
          data-testid="compare-limit-message"
          className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900 shadow-lg"
        >
          {compareMessage}
        </p>
      ) : null}
    </div>
  )
}
