'use client'

import { Button } from '@astryxdesign/core/Button'
import {
  CommandPalette,
  CommandPaletteFooter,
  CommandPaletteInput,
} from '@astryxdesign/core/CommandPalette'
import type { SearchableItem, SearchSource } from '@astryxdesign/core/Typeahead'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

import type { Locale } from '@/utilities/locales'

import { searchCopy } from './searchCopy'
import { SearchIcon } from './SearchIcon'

type SearchAux = {
  description?: string
  group?: string
  href?: string
}

type PaletteItem = SearchableItem<SearchAux>

type ApiSearchResponse = {
  ok?: boolean
  items?: Array<{
    id: string
    productId: number
    model: string
    name: string
    description: string
    href: string
  }>
}

function tokenMatch(haystack: string, query: string) {
  const hay = haystack.toLowerCase()
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!tokens.length) return false
  return tokens.every((token) => hay.includes(token))
}

export function GlobalSearchCommand({ locale }: { locale: Locale }) {
  const copy = searchCopy[locale]
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const hrefMap = useRef(new Map<string, string>())

  const searchSource = useMemo<SearchSource<PaletteItem>>(() => {
    let controller: AbortController | null = null

    const navItems: PaletteItem[] = copy.palette.navItems.map((item) => ({
      id: item.id,
      label: item.label,
      auxiliaryData: {
        group: copy.palette.pagesGroup,
        description: item.description,
        href: `/${locale}${item.href}`,
      },
    }))

    function register(items: PaletteItem[]) {
      for (const item of items) {
        const href = item.auxiliaryData?.href
        if (href) hrefMap.current.set(item.id, href)
      }
      return items
    }

    async function fetchProducts(query: string, limit: number) {
      controller?.abort()
      controller = new AbortController()
      try {
        const res = await fetch(
          `/api/search?locale=${locale}&q=${encodeURIComponent(query)}&limit=${limit}`,
          { signal: controller.signal },
        )
        if (!res.ok) return []
        const data = (await res.json()) as ApiSearchResponse
        if (!data.ok || !Array.isArray(data.items)) return []
        return data.items.map<PaletteItem>((item) => ({
          id: item.id,
          label: item.name,
          auxiliaryData: {
            group: copy.palette.productsGroup,
            description: item.model ? `${item.model} · ${item.description}` : item.description,
            href: item.href,
          },
        }))
      } catch (error) {
        if ((error as Error)?.name === 'AbortError') return []
        console.error('[global-search] failed to fetch suggestions', error)
        return []
      }
    }

    return {
      cancel() {
        controller?.abort()
      },
      async bootstrap() {
        const products = await fetchProducts('', 4)
        const items = [...products, ...navItems]
        return register(items)
      },
      async search(query: string) {
        const trimmed = query.trim()
        const products = trimmed ? await fetchProducts(trimmed, 8) : []
        const matchingNav = trimmed
          ? navItems.filter((item) =>
              tokenMatch(`${item.label} ${item.auxiliaryData?.description ?? ''}`, trimmed),
            )
          : navItems

        const items: PaletteItem[] = [...products, ...matchingNav]
        if (trimmed) {
          const href = `/${locale}/search?q=${encodeURIComponent(trimmed)}`
          hrefMap.current.set('search-action', href)
          items.push({
            id: 'search-action',
            label: copy.palette.searchAll.replace('{query}', trimmed),
            auxiliaryData: {
              group: copy.palette.searchGroup,
              description: copy.palette.searchAllDescription,
              href,
            },
          })
        }
        return register(items)
      },
    }
  }, [copy, locale])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.isComposing || event.repeat || event.defaultPrevented) return
      if (event.key === 'Escape') {
        setIsOpen(false)
        return
      }
      const target = event.target
      const slash =
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !(
          target instanceof HTMLElement &&
          (target.isContentEditable ||
            target.closest('input,textarea,select,[role=textbox],[role=dialog]'))
        )
      if (slash || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
        event.preventDefault()
        setIsOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  function handleSelect(value: string) {
    const href = hrefMap.current.get(value)
    if (!href) return
    router.push(href)
  }

  return (
    <>
      <Button
        label={copy.triggerLabel}
        icon={<SearchIcon size={16} />}
        isIconOnly
        variant="secondary"
        size="sm"
        onClick={() => setIsOpen(true)}
        data-testid="global-search-trigger"
      />
      <CommandPalette
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        searchSource={searchSource}
        onValueChange={handleSelect}
        label={copy.palette.dialogLabel}
        width={620}
        maxHeight={520}
        input={
          <CommandPaletteInput
            placeholder={copy.palette.placeholder}
            label={copy.palette.inputLabel}
          />
        }
        footer={<CommandPaletteFooter>{copy.palette.footerHint}</CommandPaletteFooter>}
        emptyBootstrapText={copy.palette.startTyping}
        emptySearchText={copy.palette.noResults}
        renderItem={(item) => (
          <div className="flex min-w-0 flex-col gap-0.5 py-0.5">
            <span className="truncate text-sm font-medium">{item.label}</span>
            {item.auxiliaryData?.description ? (
              <span className="line-clamp-2 text-xs opacity-70">
                {item.auxiliaryData.description}
              </span>
            ) : null}
          </div>
        )}
      />
    </>
  )
}
