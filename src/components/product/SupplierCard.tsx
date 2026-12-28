import Link from 'next/link'

import type { ProductCopy } from './productCopy'

function FactoryIcon() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 21h18M4 21V9l5 3V9l5 3V6l6 4v11M8 21v-4h3v4M15 21v-4h2v4" />
    </svg>
  )
}

function ArrowUpRight() {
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
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  )
}

export function SupplierCard({ locale, copy }: { locale: string; copy: ProductCopy['supplier'] }) {
  return (
    <aside
      className="h-fit rounded-2xl border border-neutral-200 bg-white p-5"
      data-testid="supplier-card"
    >
      <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800">
          <FactoryIcon />
        </span>
        {copy.badge}
      </div>
      <h2 className="text-base font-semibold text-neutral-950">{copy.companyName}</h2>
      <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-neutral-600">
        <img
          src="/flags/cn.svg"
          alt=""
          aria-hidden="true"
          className="mt-0.5 h-3 w-[18px] shrink-0 rounded-[1px] object-cover"
        />
        <span>{copy.meta}</span>
      </p>

      <hr className="my-4 border-neutral-200" />

      <dl className="grid grid-cols-2 gap-x-3 gap-y-4">
        {copy.metrics.map((metric) => (
          <div key={metric.label}>
            <dt className="sr-only">{metric.label}</dt>
            <dd className="text-sm font-semibold text-neutral-950">{metric.value}</dd>
            <dd className="mt-0.5 text-[11px] leading-snug text-neutral-500">{metric.label}</dd>
          </div>
        ))}
      </dl>

      <hr className="my-4 border-neutral-200" />

      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium uppercase tracking-wide text-neutral-500">
          {copy.vettingLabel}
        </span>
        <Link
          href={`/${locale}/nav-lab#factory`}
          className="inline-flex items-center gap-1 text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
          data-testid="supplier-profile-link"
        >
          {copy.vettingLink}
          <ArrowUpRight />
        </Link>
      </div>
    </aside>
  )
}
