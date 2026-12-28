'use client'

import { Button } from '@astryxdesign/core/Button'
import { useEffect, useMemo, useRef, useState } from 'react'

import { feedback } from '@/components/feedback/words'
import type { CatalogCategory, CatalogProduct } from '@/domain/procurement/catalog'
import {
  MAX_COMPARE,
  countFacets,
  filterProducts,
  mergeFacets,
  scopeProducts,
  sortProducts,
  tokensOf,
  type SortKey,
} from '@/domain/procurement/catalogQuery'
import type { Locale } from '@/utilities/locales'
import { BrowseTools } from './BrowseControls'
import { batch, browseCopy } from './browse'
import { CatalogCard } from './CatalogCard'
import { CatalogHeader } from './CatalogHeader'
import { catalogCopy } from './catalogCopy'
import { CompareTray } from './CompareTray'
import { FiltersPanel } from './FiltersPanel'
import { readResults, writeResults } from './resultsStorage'

type ProductCatalogProps = {
  locale: Locale
  products: CatalogProduct[]
  categories: CatalogCategory[]
  initialCategory?: string | null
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
  const [preview, peek] = useState<number | null>(null)
  const [list, setList] = useState(false)
  const [density, setDensity] = useState(3)
  const [limit, setLimit] = useState(batch)
  const [auto, setAuto] = useState(false)
  const [resultId, setResultId] = useState('')
  const sentinel = useRef<HTMLElement>(null)
  const t = browseCopy[locale]
  const [chosen, setChosen] = useState<Record<number, string>>({})
  useEffect(() => {
    const saved = readResults(locale, new URLSearchParams(location.search).get('results'))
    setResultId(saved?.id ?? Date.now().toString(36))
    if (!saved) return
    setCategory(saved.category)
    setSelected(saved.selected)
    setQuery(saved.query)
    setSort(saved.sort)
    setChosen(saved.chosen)
    setCompareIds(saved.compareIds.filter((id) => products.some((p) => p.id === id)))
    setLimit(saved.limit)
    setList(saved.list)
    setDensity(saved.density)
    setAuto(saved.auto)
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => window.scrollTo({ top: saved.y, behavior: 'instant' }))
    })
    return () => cancelAnimationFrame(raf)
  }, [locale, products])

  function rememberResults(event: React.MouseEvent) {
    const a = (event.target as Element).closest('a')
    if (
      !resultId ||
      !a ||
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      a.origin !== location.origin ||
      !a.pathname.startsWith('/' + locale + '/')
    )
      return
    writeResults(locale, {
      id: resultId,
      category,
      query,
      sort,
      selected,
      chosen,
      compareIds,
      list,
      density,
      limit,
      auto,
      y: scrollY,
    })
    try {
      const url = new URL(location.href)
      url.searchParams.set('results', resultId)
      if (category) url.searchParams.set('category', category)
      else url.searchParams.delete('category')
      history.replaceState(null, '', url)
    } catch {}
  }

  const tokens = useMemo(() => tokensOf(query), [query])

  const categoryFacets = useMemo(() => {
    if (category) return categories.find((entry) => entry.slug === category)?.facets ?? []
    return mergeFacets(categories)
  }, [categories, category])

  const scope = useMemo(() => scopeProducts(products, category), [products, category])
  const facets = useMemo(
    () => countFacets(scope, categoryFacets, selected, tokens, locale),
    [categoryFacets, scope, selected, tokens, locale],
  )
  const filtered = useMemo(
    () => sortProducts(filterProducts(scope, selected, tokens, locale), sort),
    [scope, selected, sort, tokens, locale],
  )

  const more = filtered.length > limit
  useEffect(() => {
    const node = sentinel.current
    if (!node || !more || !auto || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect()
        setLimit((prev) => prev + batch)
      }
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [auto, more, limit, filtered])
  const columns = [
    '',
    'grid-cols-1',
    'grid-cols-2',
    'grid-cols-2 md:grid-cols-3',
    'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  ]
  const selectedCount = Object.values(selected).reduce((total, values) => total + values.length, 0)
  const hasActiveFilters = Boolean(category) || query.trim().length > 0 || selectedCount > 0

  function toggleFacet(key: string, value: string) {
    setLimit(batch)
    setSelected((previous) => {
      const current = previous[key] ?? []
      const next = current.includes(value)
        ? current.filter((entry) => entry !== value)
        : [...current, value]
      return { ...previous, [key]: next }
    })
  }

  function selectCategory(slug: string | null) {
    setLimit(batch)
    setCategory(slug)
    setSelected({})
  }

  function clearAll() {
    setLimit(batch)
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

  const filtersNode = <FiltersPanel facets={facets} selected={selected} onToggle={toggleFacet} />

  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 pb-28 md:px-6 lg:py-10"
      data-testid="catalog-page"
      onClickCapture={rememberResults}
    >
      <CatalogHeader
        locale={locale}
        copy={copy}
        categories={categories}
        products={products}
        category={category}
        query={query}
        sort={sort}
        onCategory={selectCategory}
        onQuery={(value) => {
          setLimit(batch)
          setQuery(value)
        }}
        onSort={(value) => {
          setLimit(batch)
          setSort(value)
        }}
      />

      <BrowseTools
        locale={locale}
        list={list}
        setList={setList}
        density={density}
        setDensity={setDensity}
        auto={auto}
        setAuto={setAuto}
        filters={filtersNode}
        count={selectedCount}
        total={filtered.length}
        clear={clearAll}
        resultId={resultId}
      />
      {hasActiveFilters && (
        <nav
          data-testid="filter-chips"
          aria-label={copy.filtersTitle}
          className="mb-3 flex flex-wrap gap-2"
        >
          {category && (
            <Button
              size="sm"
              label={(categories.find((c) => c.slug === category)?.name ?? category) + ' ×'}
              onClick={() => {
                setLimit(batch)
                setCategory(null)
              }}
            />
          )}
          {query.trim() && (
            <Button
              size="sm"
              label={'“' + query.trim() + '” ×'}
              onClick={() => {
                setLimit(batch)
                setQuery('')
              }}
            />
          )}
          {facets.flatMap((f) =>
            f.options
              .filter((o) => selected[f.key]?.includes(o.value))
              .map((o) => (
                <Button
                  key={f.key + ':' + o.value}
                  size="sm"
                  label={f.label + ' · ' + o.label + ' ×'}
                  onClick={() => toggleFacet(f.key, o.value)}
                />
              )),
          )}
        </nav>
      )}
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
            <a
              href={'/' + locale + '/rfq'}
              data-testid="empty-rfq"
              className="ms-3 inline-block py-2 text-sm font-medium underline"
            >
              {feedback[locale].rfq}
            </a>
          </div>
        ) : (
          <div
            data-testid="catalog-items"
            className={'grid gap-4 ' + (list ? 'grid-cols-1' : columns[density])}
          >
            {filtered.slice(0, limit).map((product) => {
              const sku = product.skus.find((s) => s.code === chosen[product.id]) ?? product.skus[0]
              const href =
                `/${locale}/products/${product.slug}` +
                (sku ? '?sku=' + encodeURIComponent(sku.code) : '') +
                (resultId ? (sku ? '&' : '?') + 'from=' + resultId : '')
              return (
                <CatalogCard
                  key={product.id}
                  product={product}
                  sku={sku}
                  locale={locale}
                  copy={copy}
                  tokens={tokens}
                  href={href}
                  resultId={resultId}
                  list={list}
                  inCompare={compareIds.includes(product.id)}
                  previewOpen={preview === product.id}
                  onPreviewChange={(open) => peek(open ? product.id : null)}
                  onToggleCompare={() => toggleCompare(product.id)}
                  onChooseSku={(code) => setChosen((prev) => ({ ...prev, [product.id]: code }))}
                />
              )
            })}
          </div>
        )}
      </div>
      <footer
        ref={sentinel}
        className="mt-6 grid justify-items-center gap-2"
        data-testid="load-sentinel"
      >
        {more && (
          <Button data-testid="load-more" label={t[3]} onClick={() => setLimit((n) => n + batch)} />
        )}
        {!!filtered.length && (
          <small className="text-neutral-500" role="status">
            {Math.min(limit, filtered.length)} / {filtered.length}　{more ? '' : t[11]}
          </small>
        )}
      </footer>
      <CompareTray
        copy={copy}
        products={products}
        compareIds={compareIds}
        compareHref={compareHref}
        message={compareMessage}
        onToggle={toggleCompare}
        onClear={() => {
          setCompareIds([])
          setCompareMessage('')
        }}
      />
    </div>
  )
}
