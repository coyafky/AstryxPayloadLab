import { z } from 'zod'
import { locales } from '@/utilities/locales'

export const maxQuantity = 1_000_000
export const lineSchema = z.object({
  sku: z.string().min(1).max(64).optional(),
  productId: z.number().int().positive(),
  locale: z.enum(locales),
  quantity: z.number().int().min(1).max(maxQuantity),
  options: z
    .array(z.object({ key: z.string().min(1).max(120), value: z.string().min(1).max(300) }))
    .max(40),
})
export const basketSchema = z
  .array(
    lineSchema.extend({
      skuSummary: z.string().optional(),
      name: z.string(),
      model: z.string(),
      slug: z.string(),
      moq: z.number().int().positive(),
    }),
  )
  .max(100)
export type BasketItem = z.infer<typeof basketSchema>[number]
export function lineKey(item: z.infer<typeof lineSchema>) {
  if (item.sku) return JSON.stringify([item.productId, item.sku])
  return JSON.stringify([
    item.productId,
    ...item.options.map((o) => [o.key, o.value]).sort(([a], [b]) => a.localeCompare(b)),
  ])
}
export function total(items: { quantity: number }[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0)
}
