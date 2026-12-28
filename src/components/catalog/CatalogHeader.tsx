'use client'

import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs'
import { CatalogDownload } from '@/components/buyer/CatalogDownload'
import type { CatalogCategory, CatalogProduct } from '@/domain/procurement/catalog'
import type { SortKey } from '@/domain/procurement/catalogQuery'
import type { Locale } from '@/utilities/locales'
import type { CatalogCopy } from './catalogCopy'

type CatalogHeaderProps = {
  locale: Locale
  copy: CatalogCopy
  categories: CatalogCategory[]
  products: CatalogProduct[]
  category: string | null
  query: string
  sort: SortKey
  onCategory: (slug: string | null) => void
  onQuery: (value: string) => void
  onSort: (sort: SortKey) => void
}

export function CatalogHeader({
  locale,
  copy,
  categories,
  products,
  category,
  query,
  sort,
  onCategory,
  onQuery,
  onSort,
}: CatalogHeaderProps) {
  return (
    <>
      <nav className="mb-5 flex flex-wrap items-center gap-2">
        <Breadcrumbs label={copy.breadcrumbLabel}>
          <BreadcrumbItem href={`/${locale}`}>{copy.home}</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{copy.products}</BreadcrumbItem>
        </Breadcrumbs>
        <label className="inline-flex items-center gap-2 text-sm text-neutral-500">
          /
          <select
            aria-label={copy.categoryLabel}
            data-testid="crumb-category"
            value={category ?? ''}
            onChange={(e) => onCategory(e.target.value || null)}
            className="max-w-full cursor-pointer rounded-lg bg-neutral-100 px-2 py-1 text-sm text-neutral-900"
          >
            <option value="">{copy.allCategories}</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </nav>

      <header className="flex flex-wrap items-center justify-between gap-3">
        <section className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
            {copy.heading}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600 md:text-base">{copy.intro}</p>
        </section>
        <CatalogDownload locale={locale} />
      </header>

      {/* Toolbar: search, sort */}
      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="w-full max-w-md">
          <label htmlFor="catalog-search" className="sr-only">
            {copy.searchLabel}
          </label>
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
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
            onChange={(event) => onSort(event.target.value as SortKey)}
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
          onClick={() => onCategory(null)}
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
              onClick={() => onCategory(entry.slug)}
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
    </>
  )
}
