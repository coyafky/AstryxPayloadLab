import { skuSummary, unavailable } from '@/utilities/wheelSku'
import config from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'

import { Media } from '@/components/Media'
import { SiteShell } from '@/components/nav/SiteShell'
import { dirOf, localeLabels, locales, normalizeLocale } from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'

import { rfqCopy } from './copy'
import { RfqForm } from './RfqForm'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ product?: string; quantity?: string; sku?: string }>
}

export async function generateMetadata({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  return buildPageMetadata({
    route: 'rfq',
    locale,
    fallbackTitle: `${rfqCopy[locale].eyebrow} · Meridian`,
    fallbackDescription: rfqCopy[locale].intro,
    path: `/${locale}/rfq`,
  })
}

export default async function RfqPage({ params, searchParams }: Args) {
  const { locale: localeParam } = await params
  const { product: productParam, quantity: quantityParam, sku: requested } = await searchParams
  const parsedQuantity = quantityParam && /^\d+$/.test(quantityParam) ? Number(quantityParam) : null
  const initialQuantity =
    parsedQuantity && parsedQuantity > 0 ? Math.min(parsedQuantity, 1_000_000) : null
  const locale = normalizeLocale(localeParam)
  const t = rfqCopy[locale]
  const dir = dirOf(locale)

  const payload = await getPayload({ config })

  let product = null
  if (productParam && /^\d+$/.test(productParam)) {
    const result = await payload.find({
      collection: 'products',
      where: { id: { equals: Number(productParam) } },
      limit: 1,
      depth: 2,
      locale,
    })
    product = result.docs[0] ?? null
  }

  const available = product?.skus?.filter((row) => row.available) ?? []
  const sku = requested ? available.find((row) => row.code === requested) : available[0]
  if ((requested || product?.skus?.length) && !sku)
    return (
      <SiteShell locale={locale} pagePath="/rfq">
        <section className="container py-12">
          <p>{unavailable[locale]}</p>
          <Link className="underline" href={`/${locale}/products`}>
            {t.productContext}
          </Link>
        </section>
      </SiteShell>
    )
  return (
    <SiteShell
      locale={locale}
      pagePath={`/rfq${product ? `?product=${product.id}` : ''}${initialQuantity ? `&quantity=${initialQuantity}` : ''}${sku ? '&sku=' + encodeURIComponent(sku.code) : ''}`}
    >
      <div className="container py-10 md:py-16" lang={locale} dir={dir}>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/${locale}/astryx-lab`}
            className="text-sm underline underline-offset-4 opacity-75 hover:opacity-100"
          >
            {t.backToLab}
          </Link>
          <nav
            aria-label={
              locale === 'zh'
                ? '语言'
                : locale === 'th'
                  ? 'ภาษา'
                  : locale === 'ar'
                    ? 'اللغة'
                    : 'Language'
            }
            className="flex flex-wrap items-center gap-2 text-sm"
          >
            {locales.map((item) => {
              const active = item === locale
              const params = new URLSearchParams()
              if (product) params.set('product', String(product.id))
              if (sku) params.set('sku', sku.code)
              if (initialQuantity) params.set('quantity', String(initialQuantity))
              const query = params.toString() ? `?${params.toString()}` : ''
              return (
                <a
                  key={item}
                  href={`/${item}/rfq${query}`}
                  hrefLang={item}
                  lang={item}
                  aria-current={active ? 'page' : undefined}
                  className={
                    active
                      ? 'rounded-full border border-black bg-black px-3 py-1 font-semibold text-white'
                      : 'rounded-full border px-3 py-1 opacity-70 hover:opacity-100'
                  }
                >
                  {localeLabels[item]}
                </a>
              )
            })}
          </nav>
        </div>

        <header className="mb-8 max-w-3xl">
          <p className="mb-2 text-sm font-medium uppercase tracking-wide">{t.eyebrow}</p>
          <h1 className="text-3xl font-semibold md:text-4xl">{t.heading}</h1>
          <p className="mt-4 text-base opacity-75">{t.intro}</p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside>
            <div className="rounded-2xl border p-4" data-testid="rfq-product-context">
              <p className="text-xs font-medium uppercase tracking-wide opacity-60">
                {t.productContext}
              </p>
              {product ? (
                <div className="mt-3 flex flex-col gap-3">
                  {product.image && typeof product.image === 'object' ? (
                    <div className="overflow-hidden rounded-xl">
                      <Media
                        imgClassName="h-44 w-full object-cover"
                        pictureClassName="block"
                        resource={product.image}
                      />
                    </div>
                  ) : null}
                  <div>
                    <h2 className="text-lg font-semibold" data-testid="rfq-product-name">
                      {product.name}
                    </h2>
                    {sku ? (
                      <p>
                        {sku.code} · {skuSummary(sku, locale)}
                      </p>
                    ) : product.description ? (
                      <p className="mt-1 text-sm opacity-75">{product.description}</p>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="mt-3">
                  <h2 className="text-lg font-semibold">{t.generalInquiry}</h2>
                  <p className="mt-1 text-sm opacity-75">{t.generalInquiryHint}</p>
                </div>
              )}
            </div>
          </aside>

          <section aria-label={t.eyebrow}>
            <RfqForm
              locale={locale}
              copy={t}
              product={product ? { id: product.id, name: product.name, sku } : null}
              initialQuantity={initialQuantity ?? (sku ? (product?.moq ?? 1) : null)}
            />
          </section>
        </div>
      </div>
    </SiteShell>
  )
}
