import type { Product } from '@/payload-types'
import { mediaImageSet } from '@/utilities/responsiveImage'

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
    const image = mediaImageSet(media, product.name)
    return image ? [image] : []
  })
}
