import type { BasketItem } from '@/domain/procurement/basket'
import type { Locale } from '@/utilities/locales'
import { feedback } from './words'
import { z } from 'zod'

export type Notice = { locale: Locale; label: string; removed?: boolean }
export function describe(item: BasketItem, locale = item.locale) {
  const option =
    item.skuSummary?.split(' · ').at(-1) || item.options.map((o) => o.value).join(' / ')
  return [item.model || item.name, option, item.quantity + ' ' + feedback[locale].pcs]
    .filter(Boolean)
    .join(' · ')
}
export function reorder<T>(rows: T[], from: number, to: number) {
  if (from === to || from < 0 || to < 0 || from >= rows.length || to >= rows.length) return rows
  const next = rows.slice()
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}
export function shareURL(current: string, sku?: string) {
  const url = new URL(current)
  url.search = ''
  url.hash = ''
  if (sku) url.searchParams.set('sku', sku)
  return url.href
}
export const draftShape = z.object({
  name: z.string(),
  company: z.string(),
  email: z.string(),
  phone: z.string(),
  country: z.string(),
  message: z.string(),
  quantity: z.number().nullable(),
})
export function validUnits(quantity: number | null, minimum?: number) {
  if (quantity === null) return minimum === undefined
  return (
    Number.isInteger(quantity) &&
    quantity >= (minimum ?? 1) &&
    quantity <= (minimum === undefined ? 1_000_000_000 : 1_000_000)
  )
}
