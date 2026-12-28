import type { ProductCopy } from './productCopy'

export function ProductOverview({
  copy,
  description,
  keywords,
  applications,
}: {
  copy: ProductCopy['sections']
  description?: string | null
  keywords: string[]
  applications: string[]
}) {
  return (
    <section
      className="rounded-2xl border border-neutral-200 bg-white p-6"
      data-testid="product-overview"
    >
      <h2 className="text-lg font-semibold text-neutral-950">{copy.overviewTitle}</h2>
      <p className="mt-3 text-sm leading-relaxed text-neutral-600">{description || '—'}</p>

      {keywords.length > 0 ? (
        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {copy.keywordsLabel}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {keywords.map((keyword) => (
              <span
                key={keyword}
                className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-600"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {applications.length > 0 ? (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {copy.applicationsLabel}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {applications.map((application) => (
              <span
                key={application}
                className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs text-neutral-600"
              >
                {application}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
