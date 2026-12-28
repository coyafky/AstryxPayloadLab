export type ProductSpecRow = {
  label: string
  value: string
}

export type ProductVariantOption = {
  label: string
  swatch?: string
  priceAdjustment?: number
}

export type ProductVariantGroup = {
  key: string
  label: string
  display?: 'buttons' | 'swatches'
  options: ProductVariantOption[]
}

export type ProductCustomization = {
  label: string
  price: string
  note: string
}

export function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function splitList(raw: string | null | undefined): string[] {
  return (raw ?? '')
    .split(/[,，\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export type ProductContentFields = {
  variants?: string | null
  specs?: string | null
  customizations?: string | null
  keywords?: string | null
  applications?: string | null
}

export function parseProductContent(product: ProductContentFields) {
  return {
    variants: parseJson<ProductVariantGroup[]>(product.variants, []),
    specs: parseJson<ProductSpecRow[]>(product.specs, []),
    customizations: parseJson<ProductCustomization[]>(product.customizations, []),
    keywords: splitList(product.keywords),
    applications: splitList(product.applications),
  }
}
