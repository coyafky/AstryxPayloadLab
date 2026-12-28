'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ProgressivePhoto } from '@/components/feedback/Actions'
import { Button } from '@astryxdesign/core/Button'
import { Sheet as Drawer, useMobile } from '../mobile/Sheet'
import { SwipeGallery } from '../mobile/SwipeGallery'
import { useBuyerTools } from '@/components/buyer/Settings'
import { copy as buyerCopy } from '@/components/buyer/model'
import { Recent } from '@/components/buyer/Recent'
import { dirOf, type Locale } from '@/utilities/locales'
import { browseCopy, highlightParts } from './browse'
import { catalogCopy } from './catalogCopy'
import { ResponsiveImage } from '@/components/Media/ResponsiveImage'
import type { CatalogImage } from '@/domain/procurement/catalog'
import type { CatalogProduct } from '@/domain/procurement/catalog'

export function Highlight({ value, tokens }: { value: string; tokens: string[] }) {
  return (
    <>
      {highlightParts(value, tokens).map((s, i) =>
        i % 2 ? (
          <mark key={i} className="rounded bg-amber-200 text-neutral-950">
            {s}
          </mark>
        ) : (
          s
        ),
      )}
    </>
  )
}
export function BrowseTools({
  locale,
  list,
  setList,
  density,
  setDensity,
  auto,
  setAuto,
  filters,
  count,
  total,
  clear,
  resultId,
}: {
  locale: Locale
  list: boolean
  setList: (v: boolean) => void
  density: number
  setDensity: (n: number) => void
  auto: boolean
  setAuto: (v: boolean) => void
  filters: React.ReactNode
  count: number
  total: number
  clear: () => void
  resultId: string
}) {
  const [panel, open] = useState<'filters' | 'recent' | null>(null)
  const t = browseCopy[locale],
    c = catalogCopy[locale],
    tools = useBuyerTools()
  const [maxCols, setMaxCols] = useState(4)
  useEffect(() => {
    const resize = () =>
      setMaxCols(
        window.matchMedia('(min-width: 64rem)').matches
          ? 4
          : window.matchMedia('(min-width: 48rem)').matches
            ? 3
            : 2,
      )
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  const recent = tools.recentTitle || buyerCopy[locale].recent
  return (
    <section
      className="sticky top-16 z-20 my-4 flex flex-wrap items-center justify-between gap-2 border-y border-neutral-200 bg-white py-3"
      data-testid="browse-tools"
    >
      <section className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          label={c.filtersToggle + (count ? ' · ' + count : '')}
          data-testid="floating-filters"
          onClick={() => open('filters')}
        />
        {tools.recent !== false && (
          <Button
            size="sm"
            label={recent}
            data-testid="recent-toggle"
            onClick={() => open('recent')}
          />
        )}
      </section>
      <section className="flex min-w-0 flex-wrap items-center gap-2">
        <nav aria-label={t[9]} className="flex rounded-lg bg-neutral-100 p-1">
          {t.slice(0, 2).map((label, i) => (
            <button
              type="button"
              key={i}
              data-testid={i ? 'view-list' : 'view-grid'}
              aria-pressed={list === !!i}
              className="cursor-pointer rounded-md px-3 py-1 text-xs font-medium aria-pressed:bg-white aria-pressed:shadow-sm"
              onClick={() => setList(!!i)}
            >
              {label}
            </button>
          ))}
        </nav>
        {!list && (
          <label className="flex items-center gap-1 text-xs text-neutral-600">
            <bdi className="hidden sm:block">{t[2]}</bdi>
            <select
              data-testid="density"
              aria-label={t[2]}
              value={Math.min(maxCols, density)}
              className="rounded-lg border border-neutral-200 bg-white p-2 text-neutral-900"
              onChange={(e) => setDensity(Number(e.target.value))}
            >
              {[1, 2, 3, 4].slice(0, maxCols).map((n) => (
                <option key={n} value={n}>
                  {n} ×
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="flex cursor-pointer items-center gap-1.5 text-xs">
          <input
            className="accent-neutral-950"
            type="checkbox"
            data-testid="auto-load"
            checked={auto}
            onChange={(e) => setAuto(e.target.checked)}
          />
          {t[4]}
        </label>
      </section>
      <Drawer
        isOpen={!!panel}
        onOpenChange={(v) => {
          if (!v) open(null)
        }}
        label={panel === 'recent' ? recent : c.filtersTitle}
        padding={5}
      >
        <section className="grid gap-5" dir={dirOf(locale)} data-testid="browse-drawer">
          <header className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              {panel === 'recent' ? recent : c.filtersTitle}
            </h2>
            <Button label={t[5]} size="sm" onClick={() => open(null)} />
          </header>
          {panel === 'recent' ? (
            <Recent locale={locale} drawerId={resultId} />
          ) : panel === 'filters' ? (
            <>
              {filters}
              <footer className="sticky bottom-0 grid gap-2 bg-white py-3">
                <Button label={t[7] + ' · ' + total} variant="primary" onClick={() => open(null)} />
                <Button label={c.clearFilters} onClick={clear} />
              </footer>
            </>
          ) : null}
        </section>
      </Drawer>
    </section>
  )
}
export function ProductPhoto({
  locale,
  p,
  href,
  list,
  summary,
  peek,
}: {
  locale: Locale
  p: CatalogProduct
  href: string
  list: boolean
  peek: () => void
  summary: string
}) {
  const phone = useMobile()
  const images: CatalogImage[] = (
    p.photoSets?.length
      ? p.photoSets
      : [
          ...(p.imageUrl
            ? [{ src: p.imageUrl, srcSet: p.imageSrcSet ?? null, preview: p.preview ?? null }]
            : []),
          ...(p.photos ?? []).map((src) => ({ src, srcSet: null })),
        ]
  ).filter((image) => !!image.src)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const start = useRef<[number, number] | null>(null),
    held = useRef(false)
  const [hover, set] = useState(false),
    tools = useBuyerTools()
  useEffect(() => () => clearTimeout(timer.current), [])
  const cancel = () => {
    clearTimeout(timer.current)
    start.current = null
  }
  return (
    <Link
      href={href}
      prefetch={false}
      data-testid={'catalog-photo-' + p.id}
      className={
        'relative block overflow-hidden bg-neutral-100 ' +
        (list ? 'aspect-4/3 w-1/3 shrink-0 self-start' : 'aspect-4/3 w-full')
      }
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') set(true)
      }}
      onPointerLeave={() => {
        set(false)
        cancel()
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) set(true)
      }}
      onBlur={() => set(false)}
      onPointerDown={(e) => {
        held.current = false
        if (e.pointerType === 'mouse' || tools.quick === false) return
        start.current = [e.clientX, e.clientY]
        timer.current = setTimeout(() => {
          held.current = true
          peek()
        }, 520)
      }}
      onPointerMove={(e) => {
        const pt = start.current
        if (pt && Math.hypot(e.clientX - pt[0], e.clientY - pt[1]) > 9) cancel()
      }}
      onPointerCancel={cancel}
      onPointerUp={cancel}
      onContextMenu={(e) => {
        if (start.current || held.current) e.preventDefault()
      }}
      onClick={(e) => {
        if (held.current) {
          held.current = false
          e.preventDefault()
        }
      }}
    >
      {phone && images.length > 1 ? (
        <SwipeGallery photos={images} onSwipe={cancel} locale={locale} alt={p.imageAlt || p.name} />
      ) : (
        p.imageUrl && (
          <ProgressivePhoto
            preview={p.preview}
            alt={p.imageAlt || p.name}
            src={p.imageUrl}
            srcSet={p.imageSrcSet}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover"
          />
        )
      )}
      {hover && p.alternate && (
        <ResponsiveImage
          src={p.alternate}
          srcSet={p.alternateSrcSet}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          data-testid="second-image"
          alt=""
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {hover && (
        <aside
          className="absolute inset-x-0 bottom-0 grid gap-1 bg-neutral-950/85 p-3 text-xs text-white"
          data-testid="quick-spec"
        >
          <strong>{p.model || p.name}</strong>
          <p>{summary}</p>
        </aside>
      )}
    </Link>
  )
}
