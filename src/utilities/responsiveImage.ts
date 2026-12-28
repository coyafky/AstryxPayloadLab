import type { Media } from '@/payload-types'

export type ImageSet = {
  src: string
  srcSet?: string
  preview?: string | null
  alt?: string
  width?: number | null
  height?: number | null
}

type MediaLike = Pick<Media, 'url' | 'alt' | 'width' | 'height' | 'sizes'>

const RESPONSIVE_SIZE_KEYS = ['thumbnail', 'small', 'medium', 'large', 'xlarge'] as const

/**
 * Builds a `srcset` string from the Payload image sizes. Funds and crops such
 * as `square`/`og` are intentionally excluded because they change the aspect ratio.
 */
export function buildSrcSet(
  candidates: Array<{ url?: string | null; width?: number | null }>,
): string | undefined {
  const byWidth = new Map<number, string>()
  for (const candidate of candidates) {
    if (!candidate.url || !candidate.width || candidate.width <= 0) continue
    if (!byWidth.has(candidate.width)) byWidth.set(candidate.width, candidate.url)
  }
  if (!byWidth.size) return undefined
  return [...byWidth.entries()]
    .sort(([a], [b]) => a - b)
    .map(([width, url]) => `${url} ${width}w`)
    .join(', ')
}

export function mediaImageSet(
  media: MediaLike | number | string | null | undefined,
  fallbackAlt = '',
): ImageSet | null {
  if (!media || typeof media !== 'object' || !media.url) return null
  const sizes = media.sizes ?? {}
  const candidates = RESPONSIVE_SIZE_KEYS.map((key) => ({
    url: sizes[key]?.url,
    width: sizes[key]?.width,
  }))
  candidates.push({ url: media.url, width: media.width })
  return {
    src: media.url,
    srcSet: buildSrcSet(candidates),
    preview: sizes.thumbnail?.url ?? null,
    alt: media.alt || fallbackAlt,
    width: media.width ?? null,
    height: media.height ?? null,
  }
}

export function productImageSet(
  product: {
    name?: string | null
    image?: unknown
    gallery?: unknown
  },
  fallbackAlt = '',
): ImageSet | null {
  const candidates: unknown[] = [
    product.image,
    ...(Array.isArray(product.gallery) ? product.gallery : []),
  ]
  for (const candidate of candidates) {
    const image = mediaImageSet(
      candidate as MediaLike | null | undefined,
      fallbackAlt || product.name || '',
    )
    if (image) return image
  }
  return null
}
