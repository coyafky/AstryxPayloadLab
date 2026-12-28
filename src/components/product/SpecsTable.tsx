import { Fragment } from 'react'

import type { ProductSpecRow } from '@/domain/procurement/productContent'
import type { AttributeGroup } from '@/utilities/productAttributes'

export function SpecsTable({
  title,
  groups,
  specs,
}: {
  title: string
  groups: AttributeGroup[]
  specs: ProductSpecRow[]
}) {
  return (
    <section
      className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
      data-testid="specs-table"
    >
      <h2 className="border-b border-neutral-200 px-6 py-4 text-lg font-semibold text-neutral-950">
        {title}
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <tbody>
            {groups.length > 0
              ? groups.map((group) => (
                  <Fragment key={group.group || 'default'}>
                    {group.group ? (
                      <tr className="border-b border-neutral-200 bg-neutral-100/80">
                        <th
                          colSpan={2}
                          scope="colgroup"
                          className="px-6 py-2 text-start text-xs font-semibold uppercase tracking-wide text-neutral-500"
                        >
                          {group.group}
                        </th>
                      </tr>
                    ) : null}
                    {group.rows.map((row) => (
                      <tr
                        key={`${group.group}-${row.key}`}
                        className="border-b border-neutral-100 last:border-b-0"
                        data-testid={`spec-row-${row.key}`}
                      >
                        <th
                          scope="row"
                          className="w-1/3 min-w-[120px] bg-neutral-50/70 px-6 py-3 text-start align-top font-medium text-neutral-500"
                        >
                          {row.label}
                        </th>
                        <td
                          className="px-6 py-3 align-top text-neutral-900"
                          data-testid={`spec-value-${row.key}`}
                        >
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))
              : specs.map((spec) => (
                  <tr
                    key={`${spec.label}-${spec.value}`}
                    className="border-b border-neutral-100 last:border-b-0"
                  >
                    <th
                      scope="row"
                      className="w-1/3 min-w-[120px] bg-neutral-50/70 px-6 py-3 text-start align-top font-medium text-neutral-500"
                    >
                      {spec.label}
                    </th>
                    <td className="px-6 py-3 align-top text-neutral-900">{spec.value}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
