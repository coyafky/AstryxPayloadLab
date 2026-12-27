'use client'
import { useEffect, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import Link from 'next/link'
import { preference } from '@/components/journey/session'
import { productImage } from '@/utilities/productFormat'
import type { Product } from '@/payload-types'
import type { Locale } from '@/utilities/locales'
import { useBuyerTools } from './Settings'
import { copy, recentIds } from './model'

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
export function Recent({ locale, current }: { locale: Locale; current?: number }) {
  const settings = useBuyerTools()
  const enabled = settings.recent !== false
  const [products, set] = useState<Product[]>([])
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
        set([])
        return
      }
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
        .then((r) => r.json())
        .then(({ docs }: { docs: Product[] }) => {
          if (!controller.signal.aborted)
            set(docs.filter((d) => d.slug).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)))
        })
        .catch(() => {
          if (!controller.signal.aborted) set([])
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
  }, [locale, count, current, enabled])
  if (!enabled || !products.length) return null
  return (
    <section
      className="mx-auto my-8 grid w-full max-w-7xl gap-4 px-4 md:px-6"
      data-testid="recent-products"
    >
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{settings.recentTitle || copy[locale].recent}</h2>
        <Button
          size="sm"
          variant="secondary"
          label={copy[locale].clear}
          onClick={() => {
            try {
              sessionStorage.removeItem(key)
            } catch {}
            set([])
          }}
        />
      </header>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => {
          const image = productImage(p)
          return (
            <Link
              key={p.id}
              href={'/' + locale + '/products/' + p.slug}
              className="flex items-center gap-3 border-t border-neutral-200 pt-3"
            >
              {image && (
                <img
                  src={image.src}
                  alt={image.alt}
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
