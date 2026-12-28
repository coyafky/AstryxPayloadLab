'use client'

import type { FacetGroup } from '@/domain/procurement/catalog'

export function FiltersPanel({
  facets,
  selected,
  onToggle,
}: {
  facets: FacetGroup[]
  selected: Record<string, string[]>
  onToggle: (key: string, value: string) => void
}) {
  return (
    <div className="space-y-5" data-testid="catalog-filters-panel">
      {facets.length === 0 ? (
        <p className="text-sm text-neutral-500">—</p>
      ) : (
        facets.map((facet) => (
          <fieldset key={facet.key} data-facet-group={facet.key} className="border-0 p-0">
            <legend className="mb-2 text-sm font-medium text-neutral-900">{facet.label}</legend>
            <div className="flex flex-wrap gap-3">
              {facet.options.map((option) => {
                const active = (selected[facet.key] ?? []).includes(option.value)
                return (
                  <label
                    key={option.value}
                    className={`inline-flex cursor-pointer focus-within:ring-2 focus-within:ring-neutral-500 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                      active
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={active}
                      onChange={() => onToggle(facet.key, option.value)}
                      data-testid={`facet-${facet.key}`}
                      data-facet-key={facet.key}
                      data-facet-value={option.value}
                    />
                    <span>{option.label}</span>
                    <span className={active ? 'text-neutral-300' : 'text-neutral-400'}>
                      ({option.count})
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))
      )}
    </div>
  )
}
