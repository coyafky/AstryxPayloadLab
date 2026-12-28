import { Badge } from '@astryxdesign/core/Badge'
import Link from 'next/link'
import { ResponsiveImage } from '@/components/Media/ResponsiveImage'

import type { CompareColumn, CompareRow } from '@/domain/procurement/compare'
import type { Locale } from '@/utilities/locales'
import type { CatalogCopy } from './catalogCopy'
import { ComparisonFrame } from './ComparisonFrame'

type CompareTableProps = {
  locale: Locale
  copy: CatalogCopy['comparePage']
  columns: CompareColumn[]
  rows: CompareRow[]
}

export function CompareTable({ locale, copy, columns, rows }: CompareTableProps) {
  return (
    <ComparisonFrame locale={locale}>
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
                key={column.id}
                scope="col"
                data-testid={`compare-col-${column.model || column.id}`}
                className="border-b border-neutral-200 p-3 text-start align-top font-normal"
              >
                {column.image ? (
                  <ResponsiveImage
                    src={column.image.src}
                    srcSet={column.image.srcSet}
                    sizes="80px"
                    alt={column.image.alt || column.name}
                    className="h-20 w-20 rounded-xl border border-neutral-200 object-cover"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-xl bg-neutral-100" />
                )}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {column.model ? <Badge variant="info" label={column.model} /> : null}
                  {column.categoryName ? <Badge label={column.categoryName} /> : null}
                </div>
                <Link
                  href={`/${locale}/products/${column.slug}`}
                  className="mt-1.5 block text-sm font-semibold text-neutral-950 hover:underline"
                >
                  {column.name}
                </Link>
                <Link
                  href={`/${locale}/rfq?product=${column.id}`}
                  data-testid={`compare-rfq-${column.model || column.id}`}
                  className="mt-3 inline-flex rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
                >
                  {copy.requestQuote}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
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
                    key={`${row.key}-${columns[index]?.id ?? index}`}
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
    </ComparisonFrame>
  )
}
