'use client'

import { Badge } from '@astryxdesign/core/Badge'
import {feedback} from '@/components/feedback/words'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { PowerSearch } from '@astryxdesign/core/PowerSearch'
import type { PowerSearchConfig, PowerSearchFilter } from '@astryxdesign/core/PowerSearch'
import {
  Typeahead,
  TypeaheadItem,
  createStaticSource,
  type SearchableItem,
} from '@astryxdesign/core/Typeahead'
import { useEffect, useMemo, useRef, useState } from 'react'

import type { Locale } from '@/utilities/locales'
import {
  filterProducts,
  type ActiveSearchFilter,
  type SearchableProduct,
} from '@/utilities/productSearch'

import { searchCopy } from './searchCopy'
import { ResponsiveImage } from '@/components/Media/ResponsiveImage'
import { SearchIcon } from './SearchIcon'

type SuggestionItem = SearchableItem<{
  model: string
  description: string
  searchTerms: string[]
}>

type SearchExperienceProps = {
  locale: Locale
  items: SearchableProduct[]
  initialQuery: string
}

function activeFiltersFrom(filters: PowerSearchFilter[]): ActiveSearchFilter[] {
  const active: ActiveSearchFilter[] = []
  for (const filter of filters) {
    const value = filter.value
    if (value.type === 'string' || value.type === 'enum') {
      if (value.value) {
        active.push({ field: filter.field, operator: filter.operator, value: value.value })
      }
    } else if (value.type === 'string_list' && value.value.length > 0) {
      for (const entry of value.value) {
        active.push({ field: filter.field, operator: filter.operator, value: entry })
      }
    }
  }
  return active
}

export function SearchExperience({ locale, items, initialQuery }: SearchExperienceProps) {
  const copy = searchCopy[locale]

  const [query, setQuery] = useState(initialQuery)
  const [typedQuery, setTypedQuery] = useState(initialQuery)
  const [filters, setFilters] = useState<PowerSearchFilter[]>([])
  const [typeaheadKey, setTypeaheadKey] = useState(0)

  const suggestionItems = useMemo<SuggestionItem[]>(
    () =>
      items.map((item) => {
        const keywords = [...item.keywords, ...item.applications]
        const modelPart =
          item.model && !item.name.toLowerCase().startsWith(item.model.toLowerCase())
            ? `${item.model} · `
            : ''
        return {
          id: String(item.id),
          label: `${modelPart}${item.name}`,
          auxiliaryData: {
            model: item.model,
            description: item.description,
            searchTerms: [item.name, item.model, item.description, ...keywords].filter(Boolean),
          },
        }
      }),
    [items],
  )

  const searchSource = useMemo(
    () =>
      createStaticSource(suggestionItems, {
        keywords: (item) => item.auxiliaryData?.searchTerms ?? [],
      }),
    [suggestionItems],
  )

  const [selectedSuggestion, setSelectedSuggestion] = useState<SuggestionItem | null>(() => {
    const normalized = initialQuery.trim().toLowerCase()
    if (!normalized) return null
    return (
      suggestionItems.find(
        (item) =>
          item.auxiliaryData?.model.toLowerCase() === normalized ||
          item.label.toLowerCase() === normalized,
      ) ?? null
    )
  })
  const selectedSuggestionRef = useRef<SuggestionItem | null>(selectedSuggestion)

  function updateSelectedSuggestion(item: SuggestionItem | null) {
    selectedSuggestionRef.current = item
    setSelectedSuggestion(item)
  }

  const applicationOptions = useMemo(() => {
    const values = new Set<string>()
    for (const item of items) {
      for (const application of item.applications) values.add(application)
    }
    return [...values]
      .sort((a, b) => a.localeCompare(b, locale))
      .map((value) => ({ value, label: value }))
  }, [items, locale])

  const powerConfig = useMemo<PowerSearchConfig>(
    () => ({
      name: 'catalog-search',
      fields: [
        {
          key: 'model',
          label: copy.page.powerFieldModel,
          description: copy.page.powerFieldModelDescription,
          operators: [
            {
              key: 'contains',
              label: copy.page.powerOperatorContains,
              value: { type: 'string' },
            },
          ],
        },
        {
          key: 'keyword',
          label: copy.page.powerFieldKeyword,
          description: copy.page.powerFieldKeywordDescription,
          operators: [
            {
              key: 'contains',
              label: copy.page.powerOperatorContains,
              value: { type: 'string' },
            },
          ],
        },
        {
          key: 'application',
          label: copy.page.powerFieldApplication,
          description: copy.page.powerFieldApplicationDescription,
          operators: [
            {
              key: 'is',
              label: copy.page.powerOperatorIs,
              value: { type: 'enum', values: applicationOptions },
            },
          ],
        },
      ],
    }),
    [applicationOptions, copy],
  )

  const activeFilters = useMemo(() => activeFiltersFrom(filters), [filters])
  const filtered = useMemo(() => filterProducts(items, query, activeFilters), [items, query, activeFilters])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (query.trim()) {
      url.searchParams.set('q', query.trim())
    } else {
      url.searchParams.delete('q')
    }
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
  }, [query])

  const hasActiveSearch = query.trim().length > 0 || filters.length > 0

  function applyQuery(nextQuery: string) {
    setQuery(nextQuery)
    setTypedQuery(nextQuery)
  }

  function clearAll() {
    setQuery('')
    setTypedQuery('')
    updateSelectedSuggestion(null)
    setFilters([])
    // Typeahead keeps its own input text; remount it so external resets also
    // clear the visible input/token.
    setTypeaheadKey((key) => key + 1)
  }

  function applyExample(example: string) {
    updateSelectedSuggestion(null)
    applyQuery(example)
    setTypeaheadKey((key) => key + 1)
  }

  return (
    <div className="container py-10 md:py-16">
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-sm font-medium uppercase tracking-wide">{copy.page.eyebrow}</p>
        <h1 className="text-3xl font-semibold md:text-4xl">{copy.page.heading}</h1>
        <p className="mt-4 text-base opacity-75">{copy.page.intro}</p>
      </header>

      <Card elevation="low" padding={4} className="mb-8">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <div className="min-w-0 flex-1">
              <Typeahead<SuggestionItem>
                key={typeaheadKey}
                label={copy.page.typeaheadLabel}
                placeholder={copy.page.typeaheadPlaceholder}
                startIcon={<SearchIcon />}
                searchSource={searchSource}
                value={selectedSuggestion}
                onChange={(item) => {
                  updateSelectedSuggestion(item)
                  if (item) {
                    const next = item.auxiliaryData?.model || item.label
                    setQuery(next)
                    setTypedQuery(next)
                  } else {
                    setQuery('')
                    setTypedQuery('')
                  }
                }}
                onChangeQuery={(nextQuery) => {
                  // Selecting a suggestion sets the query to its model/id and the
                  // typeahead then settles with an empty edit query; ignore that
                  // synthetic empty value while a suggestion remains selected.
                  if (selectedSuggestionRef.current && nextQuery.trim() === '') return
                  setTypedQuery(nextQuery)
                  setQuery(nextQuery)
                }}
                renderItem={(item) => (
                  <TypeaheadItem item={item} description={item.auxiliaryData?.description} />
                )}
                emptySearchText={copy.page.noSuggestions}
                debounceMs={0}
                maxMenuItems={6}
                hasClear
                width="100%"
                data-testid="search-typeahead"
              />
            </div>
            <Button
              label={copy.page.searchButton}
              variant="primary"
              onClick={() => {
                const next = typedQuery.trim()
                setQuery(next)
                if (
                  selectedSuggestion &&
                  next !== (selectedSuggestion.auxiliaryData?.model || selectedSuggestion.label)
                ) {
                  updateSelectedSuggestion(null)
                }
              }}
              data-testid="search-submit"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-neutral-500">{copy.page.examplesLabel}</span>
            {copy.page.examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => applyExample(example)}
                className="rounded-full border border-neutral-300 bg-white px-2.5 py-1 text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-950"
                data-testid={`search-example-${example}`}
              >
                {example}
              </button>
            ))}
          </div>

          <div className="border-t border-neutral-200 pt-4">
            <PowerSearch
              config={powerConfig}
              filters={filters}
              onChange={(nextFilters) => setFilters([...nextFilters])}
              label={copy.page.powerSearchLabel}
              isLabelHidden={false}
              placeholder={copy.page.powerSearchPlaceholder}
              startIcon={<SearchIcon />}
              menuWidth={340}
              size="md"
              data-testid="power-search"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="opacity-75" data-testid="search-result-count" aria-live="polite">
              {copy.page.resultCount(filtered.length)}
            </p>
            {hasActiveSearch ? (
              <Button
                label={copy.page.clearSearch}
                variant="secondary"
                size="sm"
                onClick={clearAll}
                data-testid="search-clear"
              />
            ) : null}
          </div>
        </div>
      </Card>

      <section aria-live="polite" aria-labelledby="search-results-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <h2 id="search-results-heading" className="text-2xl font-semibold">
            {query.trim() ? copy.page.resultsFor(query.trim()) : copy.page.defaultResultsTitle}
          </h2>
        </div>

        {filtered.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3" data-testid="search-results">
            {filtered.map((item) => (
              <div key={item.id} data-testid={`search-result-${item.id}`}>
                <Card elevation="low" padding={0}>
                  <article className="flex h-full flex-col">
                    {item.imageUrl ? (
                      <div className="overflow-hidden rounded-t-[inherit] bg-neutral-100">
                        <ResponsiveImage
                          src={item.imageUrl}
                          srcSet={item.imageSrcSet}
                          sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                          alt={item.imageAlt || item.name}
                          className="h-44 w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="flex h-44 items-center justify-center bg-neutral-100 text-sm opacity-60">
                        {item.name}
                      </div>
                    )}
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge label={item.model || copy.page.modelLabel} />
                        <span className="text-xs uppercase tracking-wide text-neutral-500">
                          {copy.page.modelLabel}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">{item.name}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                          {item.description}
                        </p>
                      </div>
                      {item.keywords.length > 0 ? (
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                            {copy.page.keywordsLabel}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {item.keywords.map((keyword) => (
                              <span
                                key={keyword}
                                className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-700"
                              >
                                {keyword}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      {item.applications.length > 0 ? (
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                            {copy.page.applicationsLabel}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {item.applications.map((application) => (
                              <span
                                key={application}
                                className="rounded-full border border-neutral-300 bg-white px-2 py-0.5 text-xs text-neutral-700"
                              >
                                {application}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                        <Button
                          href={`/${locale}/rfq?product=${item.id}`}
                          label={copy.page.rfqCta}
                          variant="primary"
                          size="sm"
                          data-testid={`search-result-rfq-${item.id}`}
                        />
                        {item.slug ? (
                          <Button
                            href={`/${locale}/products/${item.slug}`}
                            label={copy.page.detailCta}
                            variant="secondary"
                            size="sm"
                            data-testid={`search-result-details-${item.id}`}
                          />
                        ) : null}
                      </div>
                    </div>
                  </article>
                </Card>
              </div>
            ))}
          </div>
        ) : (
          <Card elevation="low" padding={6}>
            <div className="flex flex-col items-start gap-3" data-testid="search-empty">
              <h3 className="text-lg font-semibold">{copy.page.emptyTitle}</h3>
              <p className="text-sm text-neutral-600">{copy.page.emptyBody}</p>
              <Button
                label={copy.page.clearSearch}
                variant="secondary"
                size="sm"
                onClick={clearAll}
                data-testid="search-empty-clear"
              /><a href={'/'+locale+'/rfq'} data-testid="empty-rfq" className="ms-3 inline-block py-2 text-sm font-medium underline">{feedback[locale].rfq}</a>
            </div>
          </Card>
        )}
      </section>
    </div>
  )
}
