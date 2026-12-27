import config from '@payload-config'
import { Badge } from '@astryxdesign/core/Badge'
import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import type { Product } from '@/payload-types'
import { catalogCopy } from '@/components/catalog/catalogCopy'
import { SiteShell } from '@/components/nav/SiteShell'
import { normalizeLocale } from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'
import { buildAttributeRows, type ProductCategoryLike } from '@/utilities/productAttributes'
import { formatPriceRange, parseAttributeValues, productImage } from '@/utilities/productFormat'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ ids?: string }>
}

const MAX_COMPARE = 4

async function resolveLocale(params: Args['params']) {
  const { locale: localeParam } = await params
  return normalizeLocale(localeParam)
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const copy = catalogCopy[locale]
  return buildPageMetadata({
    route: 'compare',
    locale,
    fallbackTitle: `${copy.comparePage.metaTitle} · Meridian`,
    fallbackDescription: copy.comparePage.intro,
    path: `/${locale}/compare`,
  })
}

type CompareColumn = {
  product: Product
  image: { src: string; alt: string } | null
  categoryName: string | null
  attributeRows: Map<string, { label: string; value: string }>
}

export default async function ComparePage({ params, searchParams }: Args) {
  const locale = await resolveLocale(params)
  const { ids: idsParam } = await searchParams
  const copy = catalogCopy[locale].comparePage

  const ids: number[] = []
  if (typeof idsParam === 'string') {
    for (const part of idsParam.split(',')) {
      const id = Number(part.trim())
      if (!Number.isInteger(id) || id <= 0) continue
      if (ids.includes(id)) continue
      ids.push(id)
      if (ids.length >= MAX_COMPARE) break
    }
  }

  let columns: CompareColumn[] = []

  if (ids.length > 0) {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'products',
      where: { id: { in: ids } },
      limit: MAX_COMPARE,
      depth: 2,
      locale,
    })

    columns = ids
      .map((id) => result.docs.find((doc) => doc.id === id))
      .filter((doc): doc is Product => Boolean(doc))
      .map((product) => {
        const rawCategory = product.category
        const categoryDoc: ProductCategoryLike | null =
          rawCategory && typeof rawCategory === 'object'
            ? (rawCategory as ProductCategoryLike)
            : null
        const attributeRows = new Map<string, { label: string; value: string }>()
        for (const row of buildAttributeRows(categoryDoc, parseAttributeValues(product.attributeValues))) {
          attributeRows.set(row.key, { label: row.label, value: row.value })
        }
        return {
          product,
          image: productImage(product),
          categoryName: categoryDoc?.name ?? null,
          attributeRows,
        }
      })
  }

  const baseRows: Array<{ key: string; label: string; values: string[] }> = columns.length
    ? [
        {
          key: 'model',
          label: copy.rows.model,
          values: columns.map((column) => column.product.model || copy.none),
        },
        {
          key: 'category',
          label: copy.rows.category,
          values: columns.map((column) => column.categoryName || copy.none),
        },
        {
          key: 'price',
          label: copy.rows.price,
          values: columns.map((column) =>
            formatPriceRange(
              column.product.priceMin,
              column.product.priceMax,
              copy.priceOnRequest,
            ),
          ),
        },
        {
          key: 'moq',
          label: copy.rows.moq,
          values: columns.map((column) =>
            typeof column.product.moq === 'number'
              ? copy.moqValue(column.product.moq)
              : copy.none,
          ),
        },
        {
          key: 'leadTime',
          label: copy.rows.leadTime,
          values: columns.map((column) => column.product.leadTime || copy.none),
        },
      ]
    : []

  // Union of attribute keys, preserving the order they first appear.
  const attributeOrder: string[] = []
  const attributeLabels = new Map<string, string>()
  for (const column of columns) {
    for (const [key, row] of column.attributeRows) {
      if (!attributeLabels.has(key)) {
        attributeOrder.push(key)
        attributeLabels.set(key, row.label)
      }
    }
  }
  const attributeRows = attributeOrder.map((key) => ({
    key,
    label: attributeLabels.get(key) ?? key,
    values: columns.map((column) => column.attributeRows.get(key)?.value ?? copy.none),
  }))

  const allRows = [...baseRows, ...attributeRows]

  return (
    <SiteShell locale={locale} pagePath="/compare">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 lg:py-10" data-testid="compare-page">
        <Breadcrumbs label={catalogCopy[locale].breadcrumbLabel} className="mb-5">
          <BreadcrumbItem href={`/${locale}`}>{catalogCopy[locale].home}</BreadcrumbItem>
          <BreadcrumbItem href={`/${locale}/products`}>{catalogCopy[locale].products}</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{catalogCopy[locale].compare}</BreadcrumbItem>
        </Breadcrumbs>

        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{copy.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
            {copy.heading}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600 md:text-base">{copy.intro}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/products`}
              className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
              data-testid="compare-back"
            >
              {copy.back}
            </Link>
            {columns.length > 0 ? (
              <span className="inline-flex items-center gap-2 text-xs text-neutral-500" data-testid="compare-legend">
                <span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm bg-amber-100 ring-1 ring-amber-300" />
                {copy.legend}
              </span>
            ) : null}
          </div>
        </header>

        {columns.length === 0 ? (
          <div
            data-testid="compare-empty"
            className="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-10 text-center"
          >
            <h2 className="text-base font-semibold text-neutral-950">{copy.emptyTitle}</h2>
            <p className="mt-2 text-sm text-neutral-600">{copy.emptyBody}</p>
            <Link
              href={`/${locale}/products`}
              className="mt-4 inline-flex rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900 hover:border-neutral-500"
            >
              {copy.emptyAction}
            </Link>
          </div>
        ) : (
          <div
            className="mt-6 overflow-x-auto rounded-2xl border border-neutral-200 bg-white"
            data-testid="compare-table-wrap"
          >
            <table className="w-full min-w-[720px] border-collapse text-sm" data-testid="compare-table">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="w-[180px] border-b border-neutral-200 bg-neutral-50 p-3 text-start align-bottom text-xs font-semibold uppercase tracking-wide text-neutral-500"
                  >
                    {copy.specColumn}
                  </th>
                  {columns.map((column) => (
                    <th
                      key={column.product.id}
                      scope="col"
                      data-testid={`compare-col-${column.product.model || column.product.id}`}
                      className="border-b border-neutral-200 p-3 text-start align-top font-normal"
                    >
                      {column.image ? (
                        <img
                          src={column.image.src}
                          alt={column.image.alt || column.product.name}
                          className="h-20 w-20 rounded-xl border border-neutral-200 object-cover"
                        />
                      ) : (
                        <div className="h-20 w-20 rounded-xl bg-neutral-100" />
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {column.product.model ? <Badge variant="info" label={column.product.model} /> : null}
                        {column.categoryName ? <Badge label={column.categoryName} /> : null}
                      </div>
                      <Link
                        href={`/${locale}/products/${column.product.slug}`}
                        className="mt-1.5 block text-sm font-semibold text-neutral-950 hover:underline"
                      >
                        {column.product.name}
                      </Link>
                      <Link
                        href={`/${locale}/rfq?product=${column.product.id}`}
                        data-testid={`compare-rfq-${column.product.model || column.product.id}`}
                        className="mt-3 inline-flex rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
                      >
                        {copy.requestQuote}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allRows.map((row) => {
                  const differs = new Set(row.values).size > 1
                  return (
                    <tr
                      key={row.key}
                      data-testid={`compare-row-${row.key}`}
                      data-differs={differs ? 'true' : 'false'}
                      className={differs ? 'bg-amber-50/60' : 'bg-white'}
                    >
                      <th
                        scope="row"
                        className="border-t border-neutral-200 p-3 text-start align-top text-xs font-medium text-neutral-600"
                      >
                        <span>{row.label}</span>
                        {differs ? (
                          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                            {copy.differs}
                          </span>
                        ) : null}
                      </th>
                      {row.values.map((value, index) => (
                        <td
                          key={`${row.key}-${columns[index]?.product.id ?? index}`}
                          className="border-t border-neutral-200 p-3 align-top text-sm text-neutral-900"
                        >
                          {value}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </SiteShell>
  )
}
