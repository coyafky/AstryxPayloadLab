import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { Locale } from '@/utilities/locales'
import { productImage } from '@/utilities/productFormat'

/** Products with at least one available SKU, projected for the interaction lab. */
export async function loadInteractionProducts(locale: Locale) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'products',
    locale,
    depth: 1,
    overrideAccess: false,
    limit: 12,
    where: { 'skus.available': { equals: true } },
    select: { name: true, model: true, slug: true, image: true, moq: true, skus: true },
  })
  return docs.flatMap((p) => {
    const skus = p.skus?.filter((s) => s.available) ?? []
    return p.slug && skus.length
      ? [
          {
            id: p.id,
            model: p.model || '',
            slug: p.slug,
            name: p.name,
            src: productImage(p)?.src,
            moq: p.moq || 1,
            skus,
          },
        ]
      : []
  })
}
