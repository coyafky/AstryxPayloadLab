export type FacetOption = {
  value: string
  label: string
  count: number
}

export type FacetGroup = {
  key: string
  label: string
  options: FacetOption[]
}

export type CatalogCategory = {
  slug: string
  name: string
  description: string
  facets: FacetGroup[]
}

export type CatalogHighlight = {
  key: string
  label: string
  value: string
}

export type CatalogImage = {
  src: string
  srcSet?: string | null
  preview?: string | null
}

export type CatalogProduct = {
  skus: import('@/domain/procurement/wheelSku').WheelSku[]
  id: number
  slug: string
  model: string
  name: string
  description: string
  imageUrl: string | null
  imageSrcSet?: string | null
  preview?: string | null
  photos?: string[]
  photoSets?: CatalogImage[]
  alternate?: string | null
  alternateSrcSet?: string | null
  imageAlt: string
  categorySlug: string | null
  categoryName: string | null
  priceMin: number | null
  priceMax: number | null
  moq: number | null
  leadTime: string
  highlights: CatalogHighlight[]
  /** Raw filterable attribute values keyed by attribute key. */
  facets: Record<string, string>
  searchText: string
}
