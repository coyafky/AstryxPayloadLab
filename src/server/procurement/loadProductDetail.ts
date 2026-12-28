import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { parseProductContent } from '@/domain/procurement/productContent'
import { skuSummary, skuValues } from '@/domain/procurement/wheelSku'
import {
  buildAttributeRows,
  groupAttributeRows,
  type ProductCategoryLike,
} from '@/utilities/productAttributes'
import type { Locale } from '@/utilities/locales'
import { parseAttributeValues } from '@/utilities/productFormat'
import { productPhotos } from './productPhotos'

export const findProduct = cache(async (locale: Locale, slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'products',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    locale,
  })
  return docs[0]
})

/**
 * Resolves everything the product detail page renders: the selected SKU,
 * category attribute rows, JSON-backed content and related products.
 */
export async function loadProductDetail(
  locale: Locale,
  slug: string,
  requestedSku?: string | null,
) {
  const product = await findProduct(locale, slug)
  if (!product) return null

  const payload = await getPayload({ config })
  const { docs: relatedDocs } = await payload.find({
    collection: 'products',
    where: { id: { not_equals: product.id } },
    limit: 3,
    depth: 1,
    locale,
    sort: 'createdAt',
  })

  const rawCategory = product.category
  const categoryDoc: ProductCategoryLike | null =
    rawCategory && typeof rawCategory === 'object'
      ? (rawCategory as ProductCategoryLike)
      : rawCategory
        ? ((await payload.findByID({
            collection: 'product-categories',
            id: rawCategory,
            depth: 0,
            locale,
          })) as ProductCategoryLike)
        : null

  const skus = product.skus?.filter((s) => s.available) ?? []
  const sku = requestedSku ? skus.find((s) => s.code === requestedSku) : skus[0]
  const blocked = Boolean((requestedSku || product.skus?.length) && !sku)
  const description = sku ? skuSummary(sku, locale) : product.description

  const attributeValues = parseAttributeValues(product.attributeValues)
  const attributeRows = buildAttributeRows(categoryDoc, {
    ...attributeValues,
    ...(sku ? skuValues(sku) : {}),
  })
  const attributeGroups = groupAttributeRows(attributeRows)
  const highlightRows = attributeRows.filter((row) => row.highlight)

  const content = parseProductContent(product)
  const variants = product.skus?.length ? [] : content.variants
  const specsText = (attributeRows.length ? attributeRows : content.specs)
    .map((row) => row.label + ' ' + row.value)
    .join(' · ')

  return {
    product,
    categoryDoc,
    relatedDocs,
    gallery: productPhotos(product),
    skus,
    sku,
    blocked,
    description,
    attributeRows,
    attributeGroups,
    highlightRows,
    variants,
    specs: content.specs,
    customizations: content.customizations,
    keywords: content.keywords,
    applications: content.applications,
    specsText,
  }
}
