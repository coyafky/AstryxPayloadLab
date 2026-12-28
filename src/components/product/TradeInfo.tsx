import type { ProductCopy } from './productCopy'

export function TradeInfo({ copy, leadTime }: { copy: ProductCopy; leadTime?: string | null }) {
  return (
    <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-4">
      <h2 className="text-lg font-semibold text-neutral-950">{copy.sections.tradeTitle}</h2>
      <dl className="mt-4 flex flex-col gap-4 text-sm">
        {leadTime ? (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {copy.info.leadTimeLabel}
            </dt>
            <dd className="mt-1 text-neutral-900">{leadTime}</dd>
          </div>
        ) : null}
        {copy.sections.tradeRows.map((row) => (
          <div key={row.label}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {row.label}
            </dt>
            <dd className="mt-1 text-neutral-900">{row.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}
