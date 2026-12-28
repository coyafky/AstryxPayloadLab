import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs'
import type { Metadata } from 'next'
import Link from 'next/link'

import { catalogCopy } from '@/components/catalog/catalogCopy'
import { CompareTable } from '@/components/catalog/CompareTable'
import { SiteShell } from '@/components/nav/SiteShell'
import { buildCompareRows, parseCompareIds } from '@/domain/procurement/compare'
import { loadCompareColumns } from '@/server/procurement/loadCompare'
import { normalizeLocale } from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ ids?: string }>
}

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

export default async function ComparePage({ params, searchParams }: Args) {
  const locale = await resolveLocale(params)
  const { ids: idsParam } = await searchParams
  const catalog = catalogCopy[locale]
  const copy = catalog.comparePage

  const ids = parseCompareIds(idsParam)
  const columns = await loadCompareColumns(ids, locale)
  const rows = buildCompareRows(columns, copy)

  return (
    <SiteShell locale={locale} pagePath="/compare">
      <div
        className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 lg:py-10"
        data-testid="compare-page"
      >
        <Breadcrumbs label={catalog.breadcrumbLabel} className="mb-5">
          <BreadcrumbItem href={`/${locale}`}>{catalog.home}</BreadcrumbItem>
          <BreadcrumbItem href={`/${locale}/products`}>{catalog.products}</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{catalog.compare}</BreadcrumbItem>
        </Breadcrumbs>

        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            {copy.eyebrow}
          </p>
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
              <span
                className="inline-flex items-center gap-2 text-xs text-neutral-500"
                data-testid="compare-legend"
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-3 w-3 rounded-sm bg-amber-100 ring-1 ring-amber-300"
                />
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
          <CompareTable locale={locale} copy={copy} columns={columns} rows={rows} />
        )}
      </div>
    </SiteShell>
  )
}
