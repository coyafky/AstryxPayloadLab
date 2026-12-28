import { basketSchema, lineKey, maxQuantity, type BasketItem } from '@/domain/procurement/basket'
import { skuLine, skuSummary, type WheelSku } from '@/domain/procurement/wheelSku'

export type MatrixProduct = Pick<
  BasketItem,
  'productId' | 'locale' | 'model' | 'name' | 'slug' | 'moq'
> & { skus: WheelSku[] }

export function matrixRows(skus: WheelSku[]) {
  const rows = new Map<string, Map<WheelSku['finish'], WheelSku[]>>()
  const finishes = new Set<WheelSku['finish']>()
  for (const sku of skus) {
    if (!sku.available) continue
    const key = JSON.stringify([sku.diameter, sku.widthJ, sku.pcd, sku.offset])
    const row = rows.get(key) ?? new Map<WheelSku['finish'], WheelSku[]>()
    row.set(sku.finish, [...(row.get(sku.finish) ?? []), sku])
    rows.set(key, row)
    finishes.add(sku.finish)
  }
  return { rows: Array.from(rows), finishes: Array.from(finishes) }
}

export function batchPlan(
  { skus, ...product }: MatrixProduct,
  quantities: ReadonlyMap<string, string>,
  basket: BasketItem[],
) {
  const next = new Map(basket.map((item) => [lineKey(item), item]))
  const invalid = new Set<string>()
  let count = 0
  let units = 0
  for (const sku of skus) {
    if (!sku.available) continue
    const raw = quantities.get(sku.code)?.trim()
    if (!raw || /^0+$/.test(raw)) continue
    const quantity = Number(raw)
    if (!/^\d+$/.test(raw) || quantity < product.moq || quantity > maxQuantity) {
      invalid.add(sku.code)
      continue
    }
    const item = {
      ...product,
      ...skuLine(sku),
      skuSummary: skuSummary(sku, product.locale),
      quantity,
    }
    const key = lineKey(item)
    next.set(key, { ...item, quantity: quantity + (next.get(key)?.quantity ?? 0) })
    count++
    units += quantity
  }
  const result = count && !invalid.size ? basketSchema.safeParse([...next.values()]) : null
  return {
    invalid,
    count,
    units,
    overLimit: result?.success === false,
    next: result?.success ? result.data : null,
  }
}

export const matrixTitle = {
  zh: '批量选择规格',
  en: 'Select multiple SKUs',
  th: 'เลือกหลาย SKU',
  ar: 'اختيار عدة مواصفات',
}
