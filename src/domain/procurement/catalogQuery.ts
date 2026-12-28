import type { Locale } from '@/utilities/locales'
import type { CatalogCategory, CatalogProduct, FacetGroup } from './catalog'
import { matchRows, skuFields, skuValues } from './wheelSku'

export const MAX_COMPARE = 4

export type SortKey = 'recommended' | 'priceAsc' | 'priceDesc' | 'moqAsc'

export function tokensOf(query: string): string[] {
  return query
    .toLowerCase()
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean)
}

/** Facets for the "all categories" view: same key merges option counts. */
export function mergeFacets(categories: CatalogCategory[]): FacetGroup[] {
  const byKey = new Map<string, FacetGroup>()
  for (const category of categories) {
    for (const facet of category.facets) {
      const existing = byKey.get(facet.key)
      if (!existing) {
        byKey.set(facet.key, {
          key: facet.key,
          label: facet.label,
          options: facet.options.map((option) => ({ ...option })),
        })
        continue
      }
      for (const option of facet.options) {
        const previous = existing.options.find((entry) => entry.value === option.value)
        if (previous) previous.count += option.count
        else existing.options.push({ ...option })
      }
    }
  }
  return [...byKey.values()]
}

export function scopeProducts(
  products: CatalogProduct[],
  category: string | null,
): CatalogProduct[] {
  return category ? products.filter((product) => product.categorySlug === category) : products
}

/** Count matching products per facet option, ignoring only the facet being counted. */
export function countFacets(
  scope: CatalogProduct[],
  categoryFacets: FacetGroup[],
  selected: Record<string, string[]>,
  tokens: string[],
  locale: Locale,
): FacetGroup[] {
  return categoryFacets.map((facet) => {
    const counts = new Map<string, number>()
    const others = { ...selected, [facet.key]: [] }
    for (const product of scope) {
      const match = matchRows(product, others, tokens, locale)
      if (!match) continue
      const key = skuFields.find((entry) => entry === facet.key)
      const values =
        key && match.skus.length
          ? match.skus.map((row) => skuValues(row)[key])
          : [match.facets[facet.key]]
      for (const value of new Set(values))
        if (value !== undefined) counts.set(value, (counts.get(value) ?? 0) + 1)
    }
    return {
      ...facet,
      options: facet.options.map((option) => ({
        ...option,
        count: counts.get(option.value) ?? 0,
      })),
    }
  })
}

export function filterProducts(
  products: CatalogProduct[],
  selected: Record<string, string[]>,
  tokens: string[],
  locale: Locale,
): CatalogProduct[] {
  return products.flatMap((product) => {
    const match = matchRows(product, selected, tokens, locale)
    return match ? [match] : []
  })
}

function priceSortValue(product: CatalogProduct): number {
  if (typeof product.priceMin === 'number') return product.priceMin
  if (typeof product.priceMax === 'number') return product.priceMax
  return Number.POSITIVE_INFINITY
}

function moqSortValue(product: CatalogProduct): number {
  return typeof product.moq === 'number' ? product.moq : Number.POSITIVE_INFINITY
}

export function sortProducts(products: CatalogProduct[], sort: SortKey): CatalogProduct[] {
  if (sort === 'recommended') return products
  const sorted = [...products]
  if (sort === 'priceAsc') sorted.sort((a, b) => priceSortValue(a) - priceSortValue(b))
  if (sort === 'priceDesc') sorted.sort((a, b) => priceSortValue(b) - priceSortValue(a))
  if (sort === 'moqAsc') sorted.sort((a, b) => moqSortValue(a) - moqSortValue(b))
  return sorted
}
