import type { AttributeRow } from '@/utilities/productAttributes'

export function KeyAttributes({ title, rows }: { title: string; rows: AttributeRow[] }) {
  if (rows.length === 0) return null
  return (
    <section
      className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6"
      data-testid="key-attributes"
    >
      <h2 className="text-lg font-semibold text-neutral-950">{title}</h2>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
        {rows.map((row) => (
          <div key={row.key} data-testid={`key-attr-${row.key}`}>
            <dt className="text-xs font-medium text-neutral-500">{row.label}</dt>
            <dd className="mt-1 text-sm font-semibold leading-snug text-neutral-950">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
