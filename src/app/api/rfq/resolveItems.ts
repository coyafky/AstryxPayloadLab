import { sameSku, skuSummary, type WheelSku } from '@/utilities/wheelSku'
import type { Payload } from 'payload'
import { z } from 'zod'
import { lineSchema, lineKey } from '@/components/basket/model'

const variants = z.array(
  z.object({
    key: z.string(),
    label: z.string(),
    options: z.array(z.object({ label: z.string() })),
  }),
)

// Both export and submission use the same public catalog and MOQ checks.
export async function resolveItems(payload: Payload, raw: unknown) {
  const result = z.array(lineSchema).min(1).max(100).safeParse(raw)
  if (!result.success) return null
  const lines = result.data
  if (new Set(lines.map(lineKey)).size !== lines.length) return null
  const catalog = new Map<
    number,
    Map<
      string,
      {
        name: string
        model: string
        moq: number
        skus: WheelSku[]
        groups: z.infer<typeof variants>
      }
    >
  >()
  for (const locale of new Set(lines.map((item) => item.locale))) {
    const ids = lines.filter((i) => i.locale === locale).map((i) => i.productId)
    const { docs } = await payload.find({
      collection: 'products',
      locale,
      overrideAccess: false,
      depth: 0,
      limit: 100,
      where: { id: { in: ids } },
      select: { skus: true, name: true, model: true, variants: true, moq: true },
    })
    for (const doc of docs) {
      let groups: z.infer<typeof variants> = []
      try {
        groups = variants.parse(JSON.parse(doc.variants || '[]'))
      } catch {
        /* Unconfigured products can be requested without selections. */
      }
      if (!catalog.has(doc.id)) catalog.set(doc.id, new Map())
      catalog
        .get(doc.id)!
        .set(locale, {
          name: doc.name,
          model: doc.model || '',
          moq: doc.moq || 1,
          skus: doc.skus ?? [],
          groups,
        })
    }
  }
  const items = []
  for (const line of lines) {
    const product = catalog.get(line.productId)?.get(line.locale)
    if (!product || line.quantity < product.moq) return null
    const specs: string[] = []
    if (product.skus.length || line.sku) {
      const row = product.skus.find((row) => sameSku(row, line))
      if (!row) return null
      specs.push(skuSummary(row, line.locale))
    } else if (line.options.length) {
      if (product.groups.length !== line.options.length) return null
      for (const group of product.groups) {
        const selected = line.options.find((o) => o.key === group.key)
        if (!selected || !group.options.some((o) => o.label === selected.value)) return null
        specs.push(group.label + ' · ' + selected.value)
      }
    }
    items.push({
      sku: line.sku,
      product: line.productId,
      name: product.name,
      model: product.model,
      specification: specs.join('   /   '),
      quantity: line.quantity,
    })
  }
  return items
}
