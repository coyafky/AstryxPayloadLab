import { skuValues } from '@/domain/procurement/wheelSku'
import type { Product, ProductCategory } from '@/payload-types'

import type {
  CatalogCategory,
  CatalogProduct,
  FacetGroup,
  FacetOption,
} from '@/domain/procurement/catalog'
import {
  buildAttributeRows,
  formatAttributeValue,
  type CategoryAttributeDefinition,
  type ProductCategoryLike,
} from '@/utilities/productAttributes'
import { productPhotos } from './productPhotos'
import { parseAttributeValues } from '@/utilities/productFormat'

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

export function projectCatalog(categoriesRaw: ProductCategory[], productsRaw: Product[]) {
  const categoryDocs = categoriesRaw as Array<
    ProductCategoryLike & { id: number; slug?: string | null; description?: string | null }
  >

  const attributeValuesById = new Map<number, Record<string, unknown>>()
  for (const product of productsRaw) {
    attributeValuesById.set(product.id, parseAttributeValues(product.attributeValues))
  }

  const categoryProductsBySlug = new Map<string, Array<Record<string, unknown>>>()
  for (const product of productsRaw) {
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
  const sortedDocs = productsRaw
    .filter((p) => !p.skus?.length || p.skus.some((s) => s.available))
    .sort((a, b) => Number(Boolean(b.category)) - Number(Boolean(a.category)))

  const products: CatalogProduct[] = sortedDocs.map((product) => {
    const rawCategory = product.category
    const categoryDoc: ProductCategoryLike | null =
      rawCategory && typeof rawCategory === 'object' ? (rawCategory as ProductCategoryLike) : null
    const attributeValues = attributeValuesById.get(product.id) ?? {}
    const [image, ...rest] = productPhotos(product)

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
      imageSrcSet: image?.srcSet ?? null,
      preview: image?.preview ?? null,
      photos: rest.slice(0, 6).map((m) => m.src),
      photoSets: [image, ...rest.slice(0, 6)].flatMap((m) =>
        m ? [{ src: m.src, srcSet: m.srcSet ?? null, preview: m.preview ?? null }] : [],
      ),
      alternate: rest[0]?.src ?? null,
      alternateSrcSet: rest[0]?.srcSet ?? null,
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

  return { categories, products }
}
