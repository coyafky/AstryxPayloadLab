import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { Locale } from '@/utilities/locales'

/** Resolves the optional product context (and requested SKU) for the RFQ form. */
export async function loadRfqProduct(
  productParam: string | undefined,
  requestedSku: string | undefined,
  locale: Locale,
) {
  if (!productParam || !/^\d+$/.test(productParam)) return { product: null, sku: undefined }
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'products',
    where: { id: { equals: Number(productParam) } },
    limit: 1,
    depth: 2,
    locale,
  })
  const product = result.docs[0] ?? null
  const available = product?.skus?.filter((row) => row.available) ?? []
  const sku = requestedSku ? available.find((row) => row.code === requestedSku) : available[0]
  return { product, sku }
}
