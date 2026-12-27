import config from '@payload-config'
import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import Link from 'next/link'
import { getPayload } from 'payload'

import { homeData } from '@/components/home/homeData'
import { NavIcon } from '@/components/nav/NavIcon'
import { SiteShell } from '@/components/nav/SiteShell'
import { normalizeLocale } from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'
import {
  buildAttributeRows,
  type ProductCategoryLike,
} from '@/utilities/productAttributes'
import {
  formatPrice,
  formatPriceRange,
  parseAttributeValues,
  productImage,
} from '@/utilities/productFormat'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const copy = homeData[locale]
  return buildPageMetadata({
    route: 'home-lab',
    locale,
    fallbackTitle: `${copy.hero.title} · Meridian`,
    fallbackDescription: copy.hero.subtitle,
    path: `/${locale}/home-lab`,
  })
}

function ArrowRight() {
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
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function ClockIcon() {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12l4 4 10-10" />
    </svg>
  )
}

export default async function HomePage({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const copy = homeData[locale]

  const payload = await getPayload({ config })
  const [categoryResult, productResult] = await Promise.all([
    payload.find({
      collection: 'product-categories',
      limit: 20,
      depth: 0,
      locale,
      sort: 'createdAt',
    }),
    payload.find({
      collection: 'products',
      limit: 60,
      depth: 2,
      locale,
      sort: 'createdAt',
    }),
  ])

  const categories = categoryResult.docs
  const products = productResult.docs

  const categorySlugOf = (product: (typeof products)[number]): string | null => {
    const category = product.category
    if (category && typeof category === 'object') return category.slug ?? null
    return null
  }

  const categoryDocOf = (product: (typeof products)[number]): ProductCategoryLike | null => {
    const category = product.category
    if (category && typeof category === 'object') return category as ProductCategoryLike
    return null
  }

  // Products in a template-driven category come first so the wheels demo leads.
  const orderedProducts = [...products].sort(
    (a, b) => Number(Boolean(b.category)) - Number(Boolean(a.category)),
  )
  const featuredProducts = orderedProducts.slice(0, 6)
  const heroProduct = orderedProducts.find((product) => product.model === 'FW-19') ?? orderedProducts[0]
  const heroImage = heroProduct ? productImage(heroProduct) : null

  return (
    <SiteShell locale={locale} pagePath="/home-lab">
      {/* 1. Hero: value proposition, dual CTA, trust badges, featured product visual */}
      <section data-testid="home-hero" className="border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 md:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-20">
          <div className="min-w-0">
            <p className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600">
              {copy.hero.eyebrow}
            </p>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-neutral-950 md:text-5xl">
              {copy.hero.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-600">
              {copy.hero.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                href={`/${locale}/rfq`}
                label={copy.hero.primaryCta}
                variant="primary"
                data-testid="home-hero-rfq"
              />
              <Button
                href={`/${locale}/products`}
                label={copy.hero.secondaryCta}
                variant="secondary"
                data-testid="home-hero-products"
              />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2" data-testid="home-trust-badges">
              {copy.hero.badges.map((badge) => (
                <Badge key={badge} label={badge} />
              ))}
              <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
                <ClockIcon />
                {copy.hero.trustNote}
              </span>
            </div>
          </div>

          <div className="relative min-w-0">
            <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
              {heroImage ? (
                <img
                  src={heroImage.src}
                  alt={copy.hero.imageAlt}
                  className="aspect-[4/3] w-full object-cover"
                  data-testid="home-hero-image"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full items-center justify-center bg-neutral-100 text-neutral-400">
                  {copy.hero.imageAlt}
                </div>
              )}
            </div>
            {heroProduct ? (
              <Link
                href={`/${locale}/products/${heroProduct.slug}`}
                data-testid="home-hero-featured-card"
                className="absolute bottom-4 start-4 end-4 rounded-2xl border border-neutral-200 bg-white/95 p-4 shadow-lg backdrop-blur transition hover:border-neutral-300 md:end-auto md:w-[330px]"
              >
                <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  {copy.hero.featuredLabel}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  {heroProduct.model ? <Badge variant="info" label={heroProduct.model} /> : null}
                  <span className="truncate text-sm font-semibold text-neutral-950">
                    {heroProduct.name}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-600">
                  {typeof heroProduct.priceMin === 'number' ? (
                    <span className="text-sm font-semibold text-neutral-950">
                      {copy.hero.fromLabel} {formatPrice(heroProduct.priceMin)}
                    </span>
                  ) : null}
                  {typeof heroProduct.moq === 'number' ? (
                    <span>{copy.hero.moqShort(heroProduct.moq)}</span>
                  ) : null}
                  {heroProduct.leadTime ? <span>{heroProduct.leadTime}</span> : null}
                </div>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4">
                  {copy.hero.featuredCta}
                  <ArrowRight />
                </span>
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {/* 2. Factory capability stats */}
      <section data-testid="home-stats" className="border-b border-neutral-200 bg-white">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4 md:px-6 lg:py-10">
          {copy.stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-semibold tracking-tight text-neutral-950 md:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-neutral-500 md:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 lg:py-16">
        {/* 3. Product categories (Payload product-categories) */}
        <section data-testid="home-categories" aria-labelledby="home-categories-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {copy.categories.eyebrow}
              </p>
              <h2 id="home-categories-title" className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl">
                {copy.categories.title}
              </h2>
              <p className="mt-2 text-sm text-neutral-600">{copy.categories.intro}</p>
            </div>
            <Link
              href={`/${locale}/products`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
              data-testid="home-categories-all"
            >
              {copy.categories.allLink}
              <ArrowRight />
            </Link>
          </div>

          {categories.length > 0 ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/${locale}/products?category=${category.slug}`}
                  data-testid={`home-category-${category.slug}`}
                  className="group flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-400"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold text-neutral-950">{category.name}</h3>
                    <span className="mt-0.5 text-neutral-400 transition group-hover:text-neutral-900">
                      <ArrowRight />
                    </span>
                  </div>
                  {category.description ? (
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">{category.description}</p>
                  ) : null}
                  <p className="mt-4 text-xs text-neutral-500">
                    {copy.categories.specCount(category.attributes?.length ?? 0)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-2xl border border-dashed border-neutral-300 p-6 text-sm text-neutral-500">
              {copy.categories.empty}
            </p>
          )}
        </section>

        {/* 4. Featured products (Payload products) */}
        <section data-testid="home-featured" aria-labelledby="home-featured-title" className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {copy.featured.eyebrow}
              </p>
              <h2 id="home-featured-title" className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl">
                {copy.featured.title}
              </h2>
              <p className="mt-2 text-sm text-neutral-600">{copy.featured.intro}</p>
            </div>
            <Link
              href={`/${locale}/products`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
            >
              {copy.featured.viewAll}
              <ArrowRight />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => {
              const image = productImage(product)
              const categoryDoc = categoryDocOf(product)
              const highlightRows = buildAttributeRows(
                categoryDoc,
                parseAttributeValues(product.attributeValues),
              )
                .filter((row) => row.highlight)
                .slice(0, 3)
              return (
                <article
                  key={product.id}
                  data-testid={`home-product-${product.model ?? product.id}`}
                  className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white"
                >
                  <Link href={`/${locale}/products/${product.slug}`} className="block">
                    {image ? (
                      <img
                        src={image.src}
                        alt={image.alt || product.name}
                        className="aspect-[4/3] w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="aspect-[4/3] w-full bg-neutral-100" />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {product.model ? <Badge variant="info" label={product.model} /> : null}
                      {categoryDoc?.name ? <Badge label={categoryDoc.name} /> : null}
                    </div>
                    <h3 className="mt-2 text-sm font-semibold text-neutral-950">
                      <Link href={`/${locale}/products/${product.slug}`} className="hover:underline">
                        {product.name}
                      </Link>
                    </h3>
                    {highlightRows.length > 0 ? (
                      <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-600">
                        {highlightRows.map((row) => (
                          <div key={row.key} className="inline-flex gap-1">
                            <dt className="text-neutral-500">{row.label}</dt>
                            <dd className="font-medium text-neutral-800">{row.value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-base font-semibold text-neutral-950">
                        {formatPriceRange(
                          product.priceMin,
                          product.priceMax,
                          copy.featured.priceOnRequest,
                        )}
                      </span>
                      {typeof product.moq === 'number' ? (
                        <span className="text-xs text-neutral-500">{copy.featured.moq(product.moq)}</span>
                      ) : null}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3">
                      {product.leadTime ? (
                        <span className="text-xs text-neutral-500">{product.leadTime}</span>
                      ) : (
                        <span />
                      )}
                      <Link
                        href={`/${locale}/products/${product.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
                      >
                        {copy.featured.details}
                        <ArrowRight />
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* 5. Advantages */}
        <section data-testid="home-advantages" aria-labelledby="home-advantages-title" className="mt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {copy.advantages.eyebrow}
            </p>
            <h2 id="home-advantages-title" className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl">
              {copy.advantages.title}
            </h2>
            <p className="mt-2 text-sm text-neutral-600">{copy.advantages.intro}</p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {copy.advantages.items.map((item) => (
              <div key={item.title} className="rounded-2xl border border-neutral-200 bg-white p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800">
                  <NavIcon name={item.icon} size={20} />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-neutral-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. OEM/ODM process */}
        <section data-testid="home-process" aria-labelledby="home-process-title" className="mt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {copy.process.eyebrow}
            </p>
            <h2 id="home-process-title" className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl">
              {copy.process.title}
            </h2>
            <p className="mt-2 text-sm text-neutral-600">{copy.process.intro}</p>
          </div>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {copy.process.steps.map((step, index) => (
              <li key={step.title} className="relative rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
                <span className="inline-flex h-7 items-center rounded-full border border-neutral-200 bg-white px-2.5 text-[11px] font-semibold text-neutral-600">
                  {copy.process.stepLabel(index + 1)}
                </span>
                <h3 className="mt-3 text-sm font-semibold text-neutral-950">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 7. Applications & industries */}
        <section data-testid="home-applications" aria-labelledby="home-applications-title" className="mt-16">
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 md:p-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {copy.applications.eyebrow}
              </p>
              <h2 id="home-applications-title" className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl">
                {copy.applications.title}
              </h2>
              <p className="mt-2 text-sm text-neutral-600">{copy.applications.intro}</p>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2">
              {copy.applications.items.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-sm text-neutral-700"
                >
                  <span className="text-neutral-400">
                    <CheckIcon />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 8. Certifications */}
        <section data-testid="home-certifications" aria-labelledby="home-certifications-title" className="mt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {copy.certifications.eyebrow}
            </p>
            <h2 id="home-certifications-title" className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl">
              {copy.certifications.title}
            </h2>
            <p className="mt-2 text-sm text-neutral-600">{copy.certifications.intro}</p>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {copy.certifications.items.map((cert) => (
              <li key={cert.name} className="rounded-2xl border border-neutral-200 bg-white p-4 text-center">
                <p className="text-sm font-semibold text-neutral-950">{cert.name}</p>
                <p className="mt-1 text-[11px] leading-snug text-neutral-500">{cert.note}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* 9. Buyer FAQ */}
        <section data-testid="home-faq" aria-labelledby="home-faq-title" className="mt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {copy.faq.eyebrow}
            </p>
            <h2 id="home-faq-title" className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl">
              {copy.faq.title}
            </h2>
            <p className="mt-2 text-sm text-neutral-600">{copy.faq.intro}</p>
          </div>
          <div className="mt-6 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white px-4 md:px-6">
            {copy.faq.items.map((item, index) => (
              <div key={item.q} className="py-1">
                <Collapsible
                  trigger={<span className="text-sm font-medium text-neutral-950">{item.q}</span>}
                  defaultIsOpen={index === 0}
                  data-testid={`home-faq-item-${index}`}
                >
                  <p className="pb-3 text-sm leading-relaxed text-neutral-600">{item.a}</p>
                </Collapsible>
              </div>
            ))}
          </div>
        </section>

        {/* 10. Final CTA band */}
        <section data-testid="home-cta" className="mt-16 rounded-3xl border border-neutral-200 bg-neutral-50 p-8 md:p-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 md:text-3xl">{copy.cta.title}</h2>
              <p className="mt-3 text-sm text-neutral-600 md:text-base">{copy.cta.body}</p>
              <p className="mt-3 text-xs text-neutral-500">{copy.cta.note}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button
                href={`/${locale}/rfq`}
                label={copy.cta.primary}
                variant="primary"
                data-testid="home-cta-rfq"
              />
              <Button
                href={`/${locale}/products`}
                label={copy.cta.secondary}
                variant="secondary"
                data-testid="home-cta-products"
              />
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  )
}
