import { skuSummary, skuValues, unavailable } from '@/utilities/wheelSku'
import config from '@payload-config'
import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs'
import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'
import { generateMeta } from '@/utilities/generateMeta'

import type { Media } from '@/payload-types'
import { Recent } from '@/components/buyer/Recent'
import { SiteShell } from '@/components/nav/SiteShell'
import { ProductGallery } from '@/components/product/ProductGallery'
import {
  ProductPurchasePanel,
  type ProductCustomization,
  type ProductVariantGroup,
} from '@/components/product/ProductPurchasePanel'
import { productCopy } from '@/components/product/productCopy'
import { normalizeLocale } from '@/utilities/locales'
import {
  buildAttributeRows,
  groupAttributeRows,
  type ProductCategoryLike,
} from '@/utilities/productAttributes'

export const dynamic = 'force-dynamic'

type Args = {
  searchParams: Promise<{ sku?: string }>
  params: Promise<{ locale: string; slug: string }>
}

type SpecRow = {
  label: string
  value: string
}

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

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

const findProduct = cache(async (locale: ReturnType<typeof normalizeLocale>, slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'products',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    locale,
  })
  return docs[0]
})

export async function generateMetadata({ params }: Args) {
  const { locale: lang, slug } = await params
  const locale = normalizeLocale(lang)
  const product = await findProduct(locale, slug)
  if (!product) notFound()
  return generateMeta({
    path: '/' + locale + '/products/' + encodeURIComponent(slug),
    doc: {
      title: product.name,
      meta: {
        title: product.meta?.title,
        description: product.meta?.description?.trim() || product.description,
        image: product.meta?.image || product.image,
      },
    },
  })
}

export default async function ProductDetailPage({ params, searchParams }: Args) {
  const { locale: localeParam, slug } = await params
  const locale = normalizeLocale(localeParam)
  const copy = productCopy[locale]

  const payload = await getPayload({ config })
  const product = await findProduct(locale, slug)
  if (!product) notFound()

  const { docs: relatedDocs } = await payload.find({
    collection: 'products',
    where: { id: { not_equals: product.id } },
    limit: 3,
    depth: 1,
    locale,
    sort: 'createdAt',
  })

  const rawCategory = product.category
  const categoryDoc: ProductCategoryLike | null =
    rawCategory && typeof rawCategory === 'object'
      ? (rawCategory as ProductCategoryLike)
      : rawCategory
        ? ((await payload.findByID({
            collection: 'product-categories',
            id: rawCategory,
            depth: 0,
            locale,
          })) as ProductCategoryLike)
        : null

  const requested = (await searchParams).sku
  const skus = product.skus?.filter((s) => s.available) ?? []
  const sku = requested ? skus.find((s) => s.code === requested) : skus[0]
  const blocked = Boolean((requested || product.skus?.length) && !sku)
  const description = sku ? skuSummary(sku, locale) : product.description
  const attributeValues =
    product.attributeValues &&
    typeof product.attributeValues === 'object' &&
    !Array.isArray(product.attributeValues)
      ? (product.attributeValues as Record<string, unknown>)
      : {}
  const attributeRows = buildAttributeRows(categoryDoc, {
    ...attributeValues,
    ...(sku ? skuValues(sku) : {}),
  })
  const attributeGroups = groupAttributeRows(attributeRows)
  const highlightRows = attributeRows.filter((row) => row.highlight)

  const rawImages: Array<number | Media | null | undefined> = [
    product.image,
    ...(Array.isArray(product.gallery) ? product.gallery : []),
  ]
  const seen = new Set<string>()
  const galleryImages: Array<{ src: string; alt: string }> = []
  for (const entry of rawImages) {
    if (!entry || typeof entry !== 'object') continue
    const media = entry as Media
    if (!media.url || seen.has(media.url)) continue
    seen.add(media.url)
    galleryImages.push({
      src: media.url,
      alt: media.alt || product.name,
    })
  }

  const variants = product.skus?.length
    ? []
    : parseJson<ProductVariantGroup[]>(product.variants, [])
  const specs = parseJson<SpecRow[]>(product.specs, [])
  const customizations = parseJson<ProductCustomization[]>(product.customizations, [])
  const keywords = (product.keywords ?? '')
    .split(/[,，\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
  const applications = (product.applications ?? '')
    .split(/[,，\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
  const galleryForClient = galleryImages.filter((image) => image.src)

  return (
    <SiteShell
      locale={locale}
      pagePath={`/products/${slug}${sku ? '?sku=' + encodeURIComponent(sku.code) : ''}`}
    >
      <div
        className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 lg:px-8 lg:py-8"
        data-testid="product-detail-page"
      >
        <Breadcrumbs label={copy.breadcrumbLabel} className="mb-5">
          <BreadcrumbItem href={`/${locale}/nav-lab`}>{copy.home}</BreadcrumbItem>
          <BreadcrumbItem href={`/${locale}/search`}>{copy.products}</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{product.name}</BreadcrumbItem>
        </Breadcrumbs>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <ProductGallery locale={locale} productName={product.name} images={galleryForClient} />
          </div>

          <div className="lg:col-span-7">
            <div className="mb-5 flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {product.model ? <Badge variant="info" label={product.model} /> : null}
                {categoryDoc?.name ? (
                  <span data-testid="product-category">
                    <Badge label={categoryDoc.name} />
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
                  <img
                    src="/flags/cn.svg"
                    alt=""
                    aria-hidden="true"
                    className="h-3 w-[18px] rounded-[1px] object-cover"
                  />
                  {copy.supplier.companyName}
                </span>
              </div>
              <h1
                className="text-2xl font-semibold tracking-tight text-neutral-950 md:text-3xl"
                data-testid="product-title"
              >
                {product.name}
              </h1>
              {description ? (
                <p className="max-w-3xl text-sm leading-relaxed text-neutral-600">{description}</p>
              ) : null}
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_310px]">
              <div className="rounded-2xl border border-neutral-200 bg-white p-5 md:p-6">
                {blocked ? (
                  <section role="status">
                    <p>{unavailable[locale]}</p>
                    <Link
                      className="underline"
                      href={skus.length ? `/${locale}/products/${slug}` : `/${locale}/products`}
                    >
                      {copy.products}
                    </Link>
                  </section>
                ) : (
                  <ProductPurchasePanel
                    skus={skus}
                    sku={sku}
                    locale={locale}
                    slug={product.slug || slug}
                    productId={product.id}
                    model={product.model}
                    productName={product.name}
                    priceMin={product.priceMin}
                    priceMax={product.priceMax}
                    moq={product.moq ?? 1}
                    soldCount={product.soldCount ?? 0}
                    leadTime={product.leadTime}
                    variants={variants}
                    customizations={customizations}
                  />
                )}
              </div>

              <aside
                className="h-fit rounded-2xl border border-neutral-200 bg-white p-5"
                data-testid="supplier-card"
              >
                <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800">
                    <FactoryIcon />
                  </span>
                  {copy.supplier.badge}
                </div>
                <h2 className="text-base font-semibold text-neutral-950">
                  {copy.supplier.companyName}
                </h2>
                <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-neutral-600">
                  <img
                    src="/flags/cn.svg"
                    alt=""
                    aria-hidden="true"
                    className="mt-0.5 h-3 w-[18px] shrink-0 rounded-[1px] object-cover"
                  />
                  <span>{copy.supplier.meta}</span>
                </p>

                <hr className="my-4 border-neutral-200" />

                <dl className="grid grid-cols-2 gap-x-3 gap-y-4">
                  {copy.supplier.metrics.map((metric) => (
                    <div key={metric.label}>
                      <dt className="sr-only">{metric.label}</dt>
                      <dd className="text-sm font-semibold text-neutral-950">{metric.value}</dd>
                      <dd className="mt-0.5 text-[11px] leading-snug text-neutral-500">
                        {metric.label}
                      </dd>
                    </div>
                  ))}
                </dl>

                <hr className="my-4 border-neutral-200" />

                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-neutral-500">
                    {copy.supplier.vettingLabel}
                  </span>
                  <Link
                    href={`/${locale}/nav-lab#factory`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
                    data-testid="supplier-profile-link"
                  >
                    {copy.supplier.vettingLink}
                    <ArrowUpRight />
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-8">
            <section
              className="rounded-2xl border border-neutral-200 bg-white p-6"
              data-testid="product-overview"
            >
              <h2 className="text-lg font-semibold text-neutral-950">
                {copy.sections.overviewTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">{description || '—'}</p>

              {keywords.length > 0 ? (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    {copy.sections.keywordsLabel}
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
                    {copy.sections.applicationsLabel}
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

            {highlightRows.length > 0 ? (
              <section
                className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6"
                data-testid="key-attributes"
              >
                <h2 className="text-lg font-semibold text-neutral-950">
                  {copy.sections.keyAttributesTitle}
                </h2>
                <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
                  {highlightRows.map((row) => (
                    <div key={row.key} data-testid={`key-attr-${row.key}`}>
                      <dt className="text-xs font-medium text-neutral-500">{row.label}</dt>
                      <dd className="mt-1 text-sm font-semibold leading-snug text-neutral-950">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}

            <section
              className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
              data-testid="specs-table"
            >
              <h2 className="border-b border-neutral-200 px-6 py-4 text-lg font-semibold text-neutral-950">
                {copy.sections.specsTitle}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <tbody>
                    {attributeGroups.length > 0
                      ? attributeGroups.map((group) => (
                          <React.Fragment key={group.group || 'default'}>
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
                          </React.Fragment>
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
          </div>

          <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-4">
            <h2 className="text-lg font-semibold text-neutral-950">{copy.sections.tradeTitle}</h2>
            <dl className="mt-4 flex flex-col gap-4 text-sm">
              {product.leadTime ? (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    {copy.info.leadTimeLabel}
                  </dt>
                  <dd className="mt-1 text-neutral-900">{product.leadTime}</dd>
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
        </div>

        {relatedDocs.length > 0 ? (
          <section className="mt-10" data-testid="related-products">
            <div className="mb-4 flex items-end justify-between gap-4">
              <h2 className="text-xl font-semibold text-neutral-950">
                {copy.sections.relatedTitle}
              </h2>
              <Link
                href={`/${locale}/search`}
                className="text-sm font-medium text-neutral-600 underline decoration-neutral-300 underline-offset-4 hover:text-neutral-950"
              >
                {copy.products}
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedDocs.map((related) => {
                const relatedImage =
                  related.image && typeof related.image === 'object'
                    ? (related.image as Media)
                    : null
                const relatedSlug = related.slug || encodeURIComponent(String(related.id))
                const hasRange =
                  typeof related.priceMin === 'number' && typeof related.priceMax === 'number'
                return (
                  <article
                    key={related.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white"
                    data-testid={`related-product-${related.model ?? related.id}`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                      {relatedImage?.url ? (
                        <img
                          src={relatedImage.url}
                          alt={relatedImage.alt || related.name}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-4">
                      {related.model ? (
                        <span className="text-xs font-medium text-neutral-500">
                          {related.model}
                        </span>
                      ) : null}
                      <h3 className="text-sm font-semibold leading-snug text-neutral-950">
                        {related.name}
                      </h3>
                      {hasRange ? (
                        <p className="text-sm font-medium text-neutral-800">
                          {formatPrice(related.priceMin as number)} –{' '}
                          {formatPrice(related.priceMax as number)}
                        </p>
                      ) : null}
                      <div className="mt-auto pt-2">
                        <Button
                          href={`/${locale}/products/${relatedSlug}`}
                          label={copy.sections.relatedCta}
                          variant="secondary"
                          size="sm"
                        />
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        ) : null}
      </div>
      <Recent locale={locale} current={product.id}/>
    </SiteShell>
  )
}
