export type SearchableProduct = {
  id: number
  slug?: string
  model: string
  name: string
  description: string
  keywords: string[]
  applications: string[]
  imageUrl: string | null
  imageSrcSet?: string | null
  imageAlt: string
}

export type ActiveSearchFilter = {
  field: string
  operator: string
  value: string
}

export function splitTerms(value?: string | null): string[] {
  if (!value) return []
  return value
    .split(/[,，、;；\n]+/)
    .map((term) => term.trim())
    .filter(Boolean)
}

export function scoreProduct(product: SearchableProduct, query: string): number {
  const raw = query.trim().toLowerCase()
  if (!raw) return 0

  const tokens = raw.split(/\s+/).filter(Boolean)
  if (!tokens.length) return 0

  const model = product.model.toLowerCase()
  const name = product.name.toLowerCase()
  const description = product.description.toLowerCase()
  const keywords = product.keywords.map((term) => term.toLowerCase())
  const applications = product.applications.map((term) => term.toLowerCase())

  let total = 0
  for (const token of tokens) {
    let best = 0
    if (model && model === token) best = Math.max(best, 100)
    if (model.includes(token)) best = Math.max(best, 60)
    if (name.includes(token)) best = Math.max(best, 45)
    if (keywords.some((term) => term.includes(token))) best = Math.max(best, 35)
    if (applications.some((term) => term.includes(token))) best = Math.max(best, 30)
    if (description.includes(token)) best = Math.max(best, 15)
    if (best === 0) return 0
    total += best
  }

  if (model && model === raw) total += 120
  if (name === raw) total += 50
  return total
}

export function matchesActiveFilter(product: SearchableProduct, filter: ActiveSearchFilter): boolean {
  const value = filter.value.trim().toLowerCase()
  if (!value) return true

  if (filter.field === 'model') {
    return product.model.toLowerCase().includes(value)
  }
  if (filter.field === 'keyword') {
    return product.keywords.some((term) => term.toLowerCase().includes(value))
  }
  if (filter.field === 'application') {
    if (filter.operator === 'is') {
      return product.applications.some((term) => term.toLowerCase() === value)
    }
    return product.applications.some((term) => term.toLowerCase().includes(value))
  }
  return false
}

export function filterProducts(
  items: SearchableProduct[],
  query: string,
  filters: ActiveSearchFilter[] = [],
): SearchableProduct[] {
  const hasQuery = query.trim().length > 0
  return items
    .map((item) => ({ item, score: hasQuery ? scoreProduct(item, query) : 0 }))
    .filter(({ item, score }) => {
      if (hasQuery && score === 0) return false
      return filters.every((filter) => matchesActiveFilter(item, filter))
    })
    .sort((a, b) => {
      if (!hasQuery) return 0
      return b.score - a.score
    })
    .map(({ item }) => item)
}
