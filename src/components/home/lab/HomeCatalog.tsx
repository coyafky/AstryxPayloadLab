import { Badge } from '@astryxdesign/core/Badge'
import Link from 'next/link'

import type { Product, ProductCategory } from '@/payload-types'
import { buildAttributeRows, type ProductCategoryLike } from '@/utilities/productAttributes'
import type { Locale } from '@/utilities/locales'
import { formatPriceRange, parseAttributeValues } from '@/utilities/productFormat'
import { productImageSet } from '@/utilities/responsiveImage'
import { ResponsiveImage } from '@/components/Media/ResponsiveImage'
import type { HomeData } from '../homeData'
import { ArrowRight } from './icons'

export function HomeCategories({
  locale,
  copy,
  categories,
}: {
  locale: Locale
  copy: HomeData
  categories: ProductCategory[]
}) {
  return (
    <>
      {/* 3. Product categories (Payload product-categories) */}
      <section data-testid="home-categories" aria-labelledby="home-categories-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {copy.categories.eyebrow}
            </p>
            <h2
              id="home-categories-title"
              className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl"
            >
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
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {category.description}
                  </p>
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
      </section>{' '}
    </>
  )
}

export function HomeFeatured({
  locale,
  copy,
  products,
}: {
  locale: Locale
  copy: HomeData
  products: Product[]
}) {
  const categoryDocOf = (product: Product): ProductCategoryLike | null => {
    const category = product.category
    if (category && typeof category === 'object') return category as ProductCategoryLike
    return null
  }
  const featuredProducts = products
  return (
    <>
      {/* 4. Featured products (Payload products) */}
      <section data-testid="home-featured" aria-labelledby="home-featured-title" className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {copy.featured.eyebrow}
            </p>
            <h2
              id="home-featured-title"
              className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl"
            >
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
            const image = productImageSet(product, product.name)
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
                    <ResponsiveImage
                      src={image.src}
                      srcSet={image.srcSet}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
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
                      <span className="text-xs text-neutral-500">
                        {copy.featured.moq(product.moq)}
                      </span>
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
      </section>{' '}
    </>
  )
}
