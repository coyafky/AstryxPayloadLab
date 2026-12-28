import { formatPriceRange } from '@/utilities/productFormat'
import { MAX_COMPARE } from './catalogQuery'

export type CompareColumn = {
  id: number
  slug: string
  model: string | null
  name: string
  categoryName: string | null
  priceMin: number | null
  priceMax: number | null
  moq: number | null
  leadTime: string
  image: { src: string; alt?: string | null; srcSet?: string | null } | null
  attributes: Array<{ key: string; label: string; value: string }>
}

export type CompareRow = {
  key: string
  label: string
  values: string[]
}

export type CompareCopy = {
  rows: {
    model: string
    category: string
    price: string
    moq: string
    leadTime: string
  }
  moqValue: (n: number) => string
  priceOnRequest: string
  none: string
}

export function parseCompareIds(raw: string | undefined | null, max = MAX_COMPARE): number[] {
  const ids: number[] = []
  if (typeof raw !== 'string') return ids
  for (const part of raw.split(',')) {
    const id = Number(part.trim())
    if (!Number.isInteger(id) || id <= 0) continue
    if (ids.includes(id)) continue
    ids.push(id)
    if (ids.length >= max) break
  }
  return ids
}

/** Builds the base rows followed by the union of category attribute rows. */
export function buildCompareRows(columns: CompareColumn[], copy: CompareCopy): CompareRow[] {
  if (!columns.length) return []

  const baseRows: CompareRow[] = [
    {
      key: 'model',
      label: copy.rows.model,
      values: columns.map((column) => column.model || copy.none),
    },
    {
      key: 'category',
      label: copy.rows.category,
      values: columns.map((column) => column.categoryName || copy.none),
    },
    {
      key: 'price',
      label: copy.rows.price,
      values: columns.map((column) =>
        formatPriceRange(column.priceMin, column.priceMax, copy.priceOnRequest),
      ),
    },
    {
      key: 'moq',
      label: copy.rows.moq,
      values: columns.map((column) =>
        typeof column.moq === 'number' ? copy.moqValue(column.moq) : copy.none,
      ),
    },
    {
      key: 'leadTime',
      label: copy.rows.leadTime,
      values: columns.map((column) => column.leadTime || copy.none),
    },
  ]

  // Preserve the order in which attribute keys first appear across columns.
  const attributeOrder: string[] = []
  const attributeLabels = new Map<string, string>()
  for (const column of columns) {
    for (const row of column.attributes) {
      if (!attributeLabels.has(row.key)) {
        attributeOrder.push(row.key)
        attributeLabels.set(row.key, row.label)
      }
    }
  }
  const attributeRows: CompareRow[] = attributeOrder.map((key) => ({
    key,
    label: attributeLabels.get(key) ?? key,
    values: columns.map(
      (column) => column.attributes.find((row) => row.key === key)?.value ?? copy.none,
    ),
  }))

  return [...baseRows, ...attributeRows]
}
