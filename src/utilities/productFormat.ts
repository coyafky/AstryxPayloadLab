import type { Media } from '@/payload-types'

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function formatPrice(value: number | null | undefined): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return ''
  return usd.format(value)
}

export function formatPriceRange(
  min: number | null | undefined,
  max: number | null | undefined,
  fallback: string,
): string {
  const hasMin = typeof min === 'number'
  const hasMax = typeof max === 'number'
  if (!hasMin && !hasMax) return fallback
  if (hasMin && hasMax) {
    if (min === max) return formatPrice(min)
    return `${formatPrice(min)} – ${formatPrice(max)}`
  }
  return formatPrice(hasMin ? min : max)
}

export function productImage(product: {
  name?: string | null
  image?: (number | null) | Media
  gallery?: Array<(number | null) | Media> | null
}): { src: string; alt: string } | null {
  const candidates: Array<(number | null) | Media | null | undefined> = [
    product.image,
    ...(Array.isArray(product.gallery) ? product.gallery : []),
  ]
  for (const entry of candidates) {
    if (!entry || typeof entry !== 'object') continue
    const media = entry as Media
    if (!media.url) continue
    return { src: media.url, alt: media.alt || product.name || '' }
  }
  return null
}

export function parseAttributeValues(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  return raw as Record<string, unknown>
}
