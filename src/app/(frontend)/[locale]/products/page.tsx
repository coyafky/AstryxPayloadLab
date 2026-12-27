import { skuValues } from '@/utilities/wheelSku'
import config from '@payload-config'
import { getPayload } from 'payload'

import type {
  CatalogCategory,
  CatalogProduct,
  FacetGroup,
  FacetOption,
} from '@/components/catalog/types'
import { ProductCatalog } from '@/components/catalog/ProductCatalog'
import { catalogCopy } from '@/components/catalog/catalogCopy'
import { SiteShell } from '@/components/nav/SiteShell'
import { normalizeLocale } from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'
import {
  buildAttributeRows,
  formatAttributeValue,
  type CategoryAttributeDefinition,
  type ProductCategoryLike,
} from '@/utilities/productAttributes'
import { parseAttributeValues, productImage } from '@/utilities/productFormat'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ category?: string }>
}

export async function generateMetadata({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const copy = catalogCopy[locale]
  return buildPageMetadata({
    route: 'products',
    locale,
    fallbackTitle: `${copy.heading} · Meridian`,
    fallbackDescription: copy.intro,
    path: `/${locale}/products`,
  })
}

function buildFacets(
  category: ProductCategoryLike,
  categoryProducts: Array<Record<string, unknown>>,
): FacetGroup[] {
  const definitions = (category.attributes ?? []).filter(
    (definition): definition is CategoryAttributeDefinition & { key: string } =>
      Boolean(definition.filterable && definition.key),
  )

  const groups: FacetGroup[] = []
  for (const definition of definitions) {
    const key = definition.key
    const raws = categoryProducts
      .map((values) => values[key])
      .filter((value) => value !== undefined && value !== null && value !== '')

    let options: FacetOption[]
    if (definition.type === 'select') {
      options = (definition.options ?? [])
        .map((option) => {
          const value = String(option.value ?? '')
          return {
            value,
            label: formatAttributeValue(definition, value),
            count: raws.filter((raw) => String(raw) === value).length,
          }
        })
        .filter((option) => option.value !== '' && option.count > 0)
    } else {
      const byValue = new Map<string, FacetOption>()
      for (const raw of raws) {
        const value = String(raw)
        const existing = byValue.get(value)
        if (existing) {
          existing.count += 1
        } else {
          byValue.set(value, {
            value,
            label: formatAttributeValue(definition, raw),
            count: 1,
          })
        }
      }
      options = [...byValue.values()]
    }

    if (options.length > 0) {
      groups.push({ key, label: definition.label?.trim() || key, options })
    }
  }
  return groups
}

export default async function ProductsPage({ params, searchParams }: Args) {
  const { locale: localeParam } = await params
  const { category: categoryParam } = await searchParams
  const locale = normalizeLocale(localeParam)
  const copy = catalogCopy[locale]

  const payload = await getPayload({ config })
  const [categoryResult, productResult] = await Promise.all([
    payload.find({
      collection: 'product-categories',
      limit: 50,
      depth: 1,
      locale,
      sort: 'createdAt',
    }),
    payload.find({
      collection: 'products',
      limit: 200,
      depth: 2,
      locale,
      sort: 'createdAt',
    }),
  ])

  const categoryDocs = categoryResult.docs as Array<
    ProductCategoryLike & { id: number; slug?: string | null; description?: string | null }
  >

  const attributeValuesById = new Map<number, Record<string, unknown>>()
  for (const product of productResult.docs) {
    attributeValuesById.set(product.id, parseAttributeValues(product.attributeValues))
  }

  const categoryProductsBySlug = new Map<string, Array<Record<string, unknown>>>()
  for (const product of productResult.docs) {
    const rawCategory = product.category
    const slug = rawCategory && typeof rawCategory === 'object' ? rawCategory.slug : null
    if (!slug) continue
    const list = categoryProductsBySlug.get(slug) ?? []
    const base = attributeValuesById.get(product.id) ?? {}
    if (product.skus?.length) {
      for (const row of product.skus) if (row.available) list.push({ ...base, ...skuValues(row) })
    } else list.push(base)
    categoryProductsBySlug.set(slug, list)
  }

  const categories: CatalogCategory[] = categoryDocs
    .filter((category) => Boolean(category.slug))
    .map((category) => ({
      slug: category.slug as string,
      name: category.name ?? (category.slug as string),
      description: category.description ?? '',
      facets: buildFacets(category, categoryProductsBySlug.get(category.slug as string) ?? []),
    }))

  // Template-driven category products lead the default "Recommended" order.
  const sortedDocs = productResult.docs
    .filter((p) => !p.skus?.length || p.skus.some((s) => s.available))
    .sort((a, b) => Number(Boolean(b.category)) - Number(Boolean(a.category)))

  const products: CatalogProduct[] = sortedDocs.map((product) => {
    const rawCategory = product.category
    const categoryDoc: ProductCategoryLike | null =
      rawCategory && typeof rawCategory === 'object' ? (rawCategory as ProductCategoryLike) : null
    const attributeValues = attributeValuesById.get(product.id) ?? {}
    const image = productImage(product)

    const highlights = buildAttributeRows(categoryDoc, attributeValues)
      .filter((row) => row.highlight)
      .slice(0, 3)
      .map((row) => ({ key: row.key, label: row.label, value: row.value }))

    const facets: Record<string, string> = {}
    for (const definition of categoryDoc?.attributes ?? []) {
      if (!definition.filterable || !definition.key) continue
      const value = attributeValues[definition.key]
      if (value !== undefined && value !== null && value !== '') {
        facets[definition.key] = String(value)
      }
    }

    return {
      skus: product.skus?.filter((row) => row.available) ?? [],
      id: product.id,
      slug: product.slug ?? String(product.id),
      model: product.model ?? '',
      name: product.name,
      description: product.description ?? '',
      imageUrl: image?.src ?? null,
      imageAlt: image?.alt ?? product.name,
      categorySlug: categoryDoc?.slug ?? null,
      categoryName: categoryDoc?.name ?? null,
      priceMin: typeof product.priceMin === 'number' ? product.priceMin : null,
      priceMax: typeof product.priceMax === 'number' ? product.priceMax : null,
      moq: typeof product.moq === 'number' ? product.moq : null,
      leadTime: product.leadTime ?? '',
      highlights,
      facets,
      searchText: [
        product.model ?? '',
        product.name,
        product.skus?.length ? '' : (product.description ?? ''),
        product.skus?.length ? '' : (product.keywords ?? ''),
        product.applications ?? '',
        categoryDoc?.name ?? '',
      ]
        .join(' ')
        .toLowerCase(),
    }
  })

  const initialCategory =
    typeof categoryParam === 'string' && categories.some((entry) => entry.slug === categoryParam)
      ? categoryParam
      : null

  return (
    <SiteShell
      locale={locale}
      pagePath={`/products${initialCategory ? `?category=${initialCategory}` : ''}`}
    >
      <ProductCatalog
        locale={locale}
        products={products}
        categories={categories}
        initialCategory={initialCategory}
      />
      <p className="sr-only">{copy.intro}</p>
    </SiteShell>
  )
}
