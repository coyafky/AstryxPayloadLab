import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { Locale } from '@/utilities/locales'
import { productImageSet } from '@/utilities/responsiveImage'

/**
 * Loads the Payload-backed content used by the B2B home lab. Categories and
 * products are ordered so template-driven products lead the showcase.
 */
export async function loadHomeLab(locale: Locale) {
  const payload = await getPayload({ config })
  const [categoryResult, productResult] = await Promise.all([
    payload.find({
      collection: 'product-categories',
      limit: 20,
      depth: 0,
      locale,
      sort: 'createdAt',
    }),
    payload.find({
      collection: 'products',
      limit: 60,
      depth: 2,
      locale,
      sort: 'createdAt',
    }),
  ])

  const categories = categoryResult.docs
  const products = productResult.docs
  const orderedProducts = [...products].sort(
    (a, b) => Number(Boolean(b.category)) - Number(Boolean(a.category)),
  )
  const featuredProducts = orderedProducts.slice(0, 6)
  const heroProduct =
    orderedProducts.find((product) => product.model === 'FW-19') ?? orderedProducts[0]
  const heroImage = heroProduct ? productImageSet(heroProduct, heroProduct.name) : null

  return { categories, featuredProducts, heroProduct, heroImage }
}
