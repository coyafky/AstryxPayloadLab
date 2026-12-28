import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { CompareColumn } from '@/domain/procurement/compare'
import { buildAttributeRows, type ProductCategoryLike } from '@/utilities/productAttributes'
import type { Locale } from '@/utilities/locales'
import { parseAttributeValues } from '@/utilities/productFormat'
import { productImageSet } from '@/utilities/responsiveImage'

/**
 * Loads the requested products in the same order as `ids` and projects only
 * the public fields needed by the comparison table.
 */
export async function loadCompareColumns(ids: number[], locale: Locale): Promise<CompareColumn[]> {
  if (!ids.length) return []
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'products',
    where: { id: { in: ids } },
    limit: ids.length,
    depth: 2,
    locale,
  })

  return ids.flatMap((id) => {
    const product = result.docs.find((doc) => doc.id === id)
    if (!product) return []
    const rawCategory = product.category
    const categoryDoc: ProductCategoryLike | null =
      rawCategory && typeof rawCategory === 'object' ? (rawCategory as ProductCategoryLike) : null
    return [
      {
        id: product.id,
        slug: product.slug || String(product.id),
        model: product.model ?? null,
        name: product.name,
        categoryName: categoryDoc?.name ?? null,
        priceMin: product.priceMin ?? null,
        priceMax: product.priceMax ?? null,
        moq: product.moq ?? null,
        leadTime: product.leadTime ?? '',
        image: productImageSet(product, product.name),
        attributes: buildAttributeRows(
          categoryDoc,
          parseAttributeValues(product.attributeValues),
        ).map(({ key, label, value }) => ({ key, label, value })),
      },
    ]
  })
}
