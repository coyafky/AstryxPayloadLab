export type CategoryAttributeOption = {
  value?: string | null
  label?: string | null
}

export type CategoryAttributeDefinition = {
  key?: string | null
  label?: string | null
  type?: string | null
  unit?: string | null
  group?: string | null
  highlight?: boolean | null
  required?: boolean | null
  filterable?: boolean | null
  options?: CategoryAttributeOption[] | null
  helpText?: string | null
}

export type ProductCategoryLike = {
  id?: number | string
  name?: string | null
  slug?: string | null
  attributes?: CategoryAttributeDefinition[] | null
}

export type AttributeRow = {
  key: string
  label: string
  value: string
  group: string
  highlight: boolean
  filterable: boolean
}

export type AttributeGroup = {
  group: string
  rows: AttributeRow[]
}

function appendUnit(value: string, unit?: string | null): string {
  const trimmed = unit?.trim()
  if (!trimmed) return value
  if (trimmed === '"' || trimmed === '°' || trimmed === '%') return `${value}${trimmed}`
  if (value.toLowerCase().endsWith(trimmed.toLowerCase())) return value
  return `${value} ${trimmed}`
}

export function formatAttributeValue(
  definition: CategoryAttributeDefinition,
  raw: unknown,
): string {
  if (raw === undefined || raw === null || raw === '') return ''
  if (typeof raw === 'boolean') return raw ? '✓' : '—'
  const text = String(raw).trim()
  if (!text) return ''

  if (definition.type === 'select') {
    const option = definition.options?.find((entry) => String(entry.value ?? '') === text)
    return appendUnit(option?.label?.trim() || text, definition.unit)
  }

  return appendUnit(text, definition.unit)
}

export function buildAttributeRows(
  category: ProductCategoryLike | null | undefined,
  values: Record<string, unknown> | null | undefined,
): AttributeRow[] {
  const definitions = category?.attributes ?? []
  const source = values ?? {}
  const rows: AttributeRow[] = []

  for (const definition of definitions) {
    if (!definition.key) continue
    const value = formatAttributeValue(definition, source[definition.key])
    if (!value) continue
    rows.push({
      key: definition.key,
      label: definition.label?.trim() || definition.key,
      value,
      group: definition.group?.trim() || '',
      highlight: Boolean(definition.highlight),
      filterable: Boolean(definition.filterable),
    })
  }

  return rows
}

export function groupAttributeRows(rows: AttributeRow[]): AttributeGroup[] {
  const groups: AttributeGroup[] = []
  const byName = new Map<string, AttributeGroup>()

  for (const row of rows) {
    let group = byName.get(row.group)
    if (!group) {
      group = { group: row.group, rows: [] }
      byName.set(row.group, group)
      groups.push(group)
    }
    group.rows.push(row)
  }

  return groups
}
