import { Badge } from '@astryxdesign/core/Badge'
import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { browseCopy } from '@/components/catalog/browse'
import { Recent } from '@/components/buyer/Recent'
import { SiteShell } from '@/components/nav/SiteShell'
import { KeyAttributes } from '@/components/product/KeyAttributes'
import { ProductGallery } from '@/components/product/ProductGallery'
import { ProductOverview } from '@/components/product/ProductOverview'
import { ProductPurchasePanel } from '@/components/product/ProductPurchasePanel'
import { productCopy } from '@/components/product/productCopy'
import { RelatedProducts } from '@/components/product/RelatedProducts'
import { SpecsTable } from '@/components/product/SpecsTable'
import { SupplierCard } from '@/components/product/SupplierCard'
import { TradeInfo } from '@/components/product/TradeInfo'
import { SkuMatrix } from '@/components/product/SkuMatrix'
import { matrixTitle } from '@/domain/procurement/skuMatrix'
import { unavailable } from '@/domain/procurement/wheelSku'
import { findProduct, loadProductDetail } from '@/server/procurement/loadProductDetail'
import { normalizeLocale } from '@/utilities/locales'
import { generateMeta } from '@/utilities/generateMeta'

export const dynamic = 'force-dynamic'

type Args = {
  searchParams: Promise<{ sku?: string; from?: string }>
  params: Promise<{ locale: string; slug: string }>
}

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

  const { sku: requested, from } = await searchParams
  const requestedSku = typeof requested === 'string' ? requested : null
  const detail = await loadProductDetail(locale, slug, requestedSku)
  if (!detail) notFound()

  const {
    product,
    categoryDoc,
    relatedDocs,
    gallery,
    skus,
    sku,
    blocked,
    description,
    attributeRows,
    attributeGroups,
    highlightRows,
    variants,
    specs,
    customizations,
    keywords,
    applications,
    specsText,
  } = detail

  const origin = typeof from === 'string' && /^[a-z0-9-]{1,48}$/.test(from) ? from : null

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
          <BreadcrumbItem href={`/${locale}`}>{copy.home}</BreadcrumbItem>
          <BreadcrumbItem href={`/${locale}/products`}>{copy.products}</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{product.name}</BreadcrumbItem>
        </Breadcrumbs>
        {origin && (
          <Link
            prefetch={false}
            href={`/${locale}/products?results=${origin}`}
            data-testid="back-results"
            className="mb-5 inline-flex text-sm font-medium underline underline-offset-4"
          >
            {locale === 'ar' ? '→' : '←'}　{browseCopy[locale][6]}
          </Link>
        )}

        <div
          className="grid gap-8 lg:grid-cols-12 lg:gap-10"
          data-testid="product-detail-grid"
        >
          <div className="lg:col-span-5">
            <ProductGallery
              skuCode={sku?.code}
              locale={locale}
              productName={product.name}
              images={gallery}
            />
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
              {skus.length > 1 && (
                <a
                  href="#sku-matrix"
                  className="w-fit text-sm font-medium underline underline-offset-4"
                >
                  {matrixTitle[locale]} ↓
                </a>
              )}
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
                    image={gallery[0]?.src}
                    imageSrcSet={gallery[0]?.srcSet}
                    specsText={specsText}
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

              <SupplierCard locale={locale} copy={copy.supplier} />
            </div>
          </div>
        </div>

        {skus.length > 1 && (
          <SkuMatrix
            key={product.id}
            product={{
              skus,
              locale,
              productId: product.id,
              name: product.name,
              model: product.model || '',
              slug: product.slug || slug,
              moq: product.moq || 1,
            }}
          />
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-8">
            <ProductOverview
              copy={copy.sections}
              description={description}
              keywords={keywords}
              applications={applications}
            />
            <KeyAttributes title={copy.sections.keyAttributesTitle} rows={highlightRows} />
            <SpecsTable title={copy.sections.specsTitle} groups={attributeGroups} specs={specs} />
          </div>

          <TradeInfo copy={copy} leadTime={product.leadTime} />
        </div>

        <RelatedProducts locale={locale} copy={copy} products={relatedDocs} />
      </div>
      <Recent locale={locale} current={product.id} />
    </SiteShell>
  )
}
