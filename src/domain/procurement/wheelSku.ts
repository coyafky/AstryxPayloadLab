import type { Product } from '@/payload-types'
import type { Locale } from '@/utilities/locales'

export type WheelSku = NonNullable<Product['skus']>[number]
export const skuFields = ['diameter', 'widthJ', 'pcd', 'offset', 'finish'] as const
const colors = {
  'brushed-grey': ['Brushed grey', '拉丝灰', 'เทาขัด', 'رمادي مصقول'],
  'matte-black': ['Matte black', '哑光黑', 'ดำด้าน', 'أسود مطفي'],
  'gloss-black': ['Gloss black', '亮黑', 'ดำเงา', 'أسود لامع'],
  bronze: ['Bronze', '古铜', 'บรอนซ์', 'برونزي'],
  gold: ['Gold', '金色', 'ทอง', 'ذهبي'],
}
export const unavailable = {
  zh: '该 SKU 暂不可供货，请重新选择。',
  en: 'SKU unavailable. Choose another option.',
  th: 'SKU นี้ไม่พร้อมจำหน่าย กรุณาเลือกใหม่',
  ar: 'هذا الخيار غير متوفر. اختر خيارًا آخر.',
}
export function skuValues(row: WheelSku) {
  const { diameter, widthJ, pcd, offset, finish } = row
  return { diameter, widthJ, pcd, offset: String(offset), finish }
}
export function finishLabel(finish: WheelSku['finish'], locale: Locale) {
  return colors[finish][{ en: 0, zh: 1, th: 2, ar: 3 }[locale]]
}
export function skuSummary(row: WheelSku, locale: Locale) {
  const color = finishLabel(row.finish, locale)
  return [row.diameter + '" × ' + row.widthJ, 'PCD ' + row.pcd, 'ET ' + row.offset, color].join(
    ' · ',
  )
}
export function skuLine(row: WheelSku) {
  return { sku: row.code, options: skuFields.map((key) => ({ key, value: String(row[key]) })) }
}
export function sameSku(
  row: WheelSku,
  line: { sku?: string; options: { key: string; value: string }[] },
) {
  return (
    row.available === true &&
    row.code === line.sku &&
    line.options.length === skuFields.length &&
    skuFields.every((key) =>
      line.options.some((o) => o.key === key && o.value === String(row[key])),
    )
  )
}
export function matchRows<
  T extends { skus: WheelSku[]; facets: Record<string, string>; searchText: string },
>(product: T, selected: Record<string, string[]>, tokens: string[], locale: Locale) {
  const matches = (row?: WheelSku) => {
    const values: Record<string, string> = row
      ? { ...product.facets, ...skuValues(row) }
      : product.facets
    const text =
      row && tokens.length
        ? [product.searchText, row.code, skuSummary(row, locale), row.finish]
            .join(' ')
            .toLowerCase()
        : product.searchText
    return (
      tokens.every((t) => text.includes(t)) &&
      Object.entries(selected).every(
        ([key, choices]) => !choices.length || choices.includes(values[key]),
      )
    )
  }
  if (!product.skus.length) return matches() ? product : null
  const skus = product.skus.filter((s) => s.available && matches(s))
  return skus.length ? { ...product, skus } : null
}
