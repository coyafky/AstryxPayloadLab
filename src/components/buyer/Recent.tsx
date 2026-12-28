'use client'
import { useEffect, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import Link from 'next/link'
import { browseCopy } from '@/components/catalog/browse'
import { preference } from '@/components/journey/session'
import { productImageSet } from '@/utilities/responsiveImage'
import { ResponsiveImage } from '@/components/Media/ResponsiveImage'
import type { Product } from '@/payload-types'
import type { Locale } from '@/utilities/locales'
import { useBuyerTools } from './Settings'
import { copy, recentIds } from './model'
import { RetryState } from '@/components/feedback/RetryState'

const key = 'meridian.recent.v1'
function read() {
  try {
    return recentIds(JSON.parse(sessionStorage.getItem(key) || '[]'))
  } catch {
    return []
  }
}
export function remember(id: number) {
  if (preference() !== 'yes') return
  try {
    sessionStorage.setItem(key, JSON.stringify(recentIds(read(), id)))
    window.dispatchEvent(new Event('recent-change'))
  } catch {}
}
export function Recent({
  locale,
  current,
  drawerId,
}: {
  locale: Locale
  current?: number
  drawerId?: string
}) {
  const settings = useBuyerTools()
  const enabled = settings.recent !== false
  const [products, set] = useState<Product[]>([])
  const [busy, pending] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const count = settings.recentLimit || 4
  useEffect(() => {
    if (!enabled) return
    let request: AbortController | undefined
    function sync() {
      request?.abort()
      const ids =
        preference() === 'yes'
          ? read()
              .filter((id) => id !== current)
              .slice(0, count)
          : []
      if (!ids.length) {
        pending(false)
        set([])
        return
      }
      pending(true)
      setFailed(false)
      const controller = new AbortController()
      request = controller
      const query = new URLSearchParams({
        locale,
        depth: '1',
        limit: String(count),
        'where[id][in]': ids.join(','),
      })
      for (const field of ['name', 'slug', 'model', 'image', 'gallery'])
        query.set('select[' + field + ']', 'true')
      fetch('/api/products?' + query, { signal: controller.signal })
        .then((r) => {
          if (!r.ok) throw new Error('recent_failed')
          return r.json()
        })
        .then(({ docs }: { docs: Product[] }) => {
          if (!controller.signal.aborted)
            set(docs.filter((d) => d.slug).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)))
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            set([])
            setFailed(true)
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) pending(false)
        })
    }
    function init() {
      if (current && preference() === 'yes') remember(current)
      else sync()
    }
    window.addEventListener('recent-change', sync)
    window.addEventListener('journey-choice', init)
    init()
    return () => {
      request?.abort()
      window.removeEventListener('recent-change', sync)
      window.removeEventListener('journey-choice', init)
    }
  }, [locale, count, current, enabled, attempt])
  if (!enabled) return null
  if (drawerId && busy)
    return <progress aria-label={copy[locale].recent} className="w-full accent-neutral-900" />
  if (failed)
    return <RetryState locale={locale} compact onRetry={() => setAttempt((n) => n + 1)} />
  if (!products.length)
    return drawerId ? <p className="text-sm text-neutral-600">{browseCopy[locale][8]}</p> : null
  return (
    <section
      className={drawerId ? 'grid gap-4' : 'mx-auto my-8 grid w-full max-w-7xl gap-4 px-4 md:px-6'}
      data-testid="recent-products"
    >
      <header className="flex items-center justify-between gap-3">
        {!drawerId && (
          <h2 className="text-xl font-semibold">{settings.recentTitle || copy[locale].recent}</h2>
        )}
        <Button
          size="sm"
          variant="secondary"
          label={copy[locale].clear}
          onClick={() => {
            try {
              sessionStorage.removeItem(key)
            } catch {}
            set([])
            window.dispatchEvent(new Event('recent-change'))
          }}
        />
      </header>
      <section className={drawerId ? 'grid gap-4' : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'}>
        {products.map((p) => {
          const image = productImageSet(p, p.name)
          return (
            <Link
              key={p.id}
              href={'/' + locale + '/products/' + p.slug + (drawerId ? '?from=' + drawerId : '')}
              className="flex items-center gap-3 border-t border-neutral-200 pt-3"
            >
              {image && (
                <ResponsiveImage
                  src={image.src}
                  srcSet={image.srcSet}
                  sizes="64px"
                  alt={image.alt || p.name}
                  loading="lazy"
                  className="size-16 rounded-lg object-cover"
                />
              )}
              <section>
                <small className="text-neutral-500">{p.model}</small>
                <p className="text-sm font-medium">{p.name}</p>
              </section>
            </Link>
          )
        })}
      </section>
    </section>
  )
}
