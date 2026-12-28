import { z } from 'zod'

export const resultsSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,48}$/),
  category: z.string().nullable(),
  query: z.string(),
  sort: z.enum(['recommended', 'priceAsc', 'priceDesc', 'moqAsc']),
  selected: z.record(z.string(), z.array(z.string())),
  chosen: z.record(z.string(), z.string()),
  compareIds: z.array(z.number().int()).max(4),
  list: z.boolean(),
  density: z.number().int().min(1).max(4),
  auto: z.boolean(),
  limit: z.number().int().min(1),
  y: z.number().nonnegative(),
})

export type CatalogResults = z.infer<typeof resultsSchema>

const storageKey = (locale: string) => 'catalog.results.' + locale

export function readResults(locale: string, id: string | null): CatalogResults | undefined {
  if (!id) return
  try {
    const result = resultsSchema.safeParse(
      JSON.parse(sessionStorage.getItem(storageKey(locale)) || 'null'),
    )
    if (result.success && result.data.id === id) return result.data
  } catch {}
}

export function writeResults(locale: string, state: CatalogResults) {
  try {
    sessionStorage.setItem(storageKey(locale), JSON.stringify(state))
  } catch {}
}
