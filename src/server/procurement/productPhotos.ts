import type { Product } from '@/payload-types'
export function productPhotos(product: Pick<Product, 'name' | 'image' | 'gallery'>) {
  const seen = new Set<string>()
  return [product.image, ...(product.gallery ?? [])].flatMap((media) => {
    if (
      !media ||
      typeof media !== 'object' ||
      !media.url ||
      seen.has(media.url) ||
      (media.mimeType && !media.mimeType.startsWith('image/'))
    )
      return []
    seen.add(media.url)
    return [
      {
        src: media.url,
        alt: media.alt || product.name,
        preview: media.sizes?.thumbnail?.url ?? null,
      },
    ]
  })
}
