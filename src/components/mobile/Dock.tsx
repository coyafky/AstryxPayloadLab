'use client'
import { useOptions } from './PanelContext'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  House,
  LayoutGrid,
  Search,
  ShoppingBasket,
  MessagesSquare,
  SlidersHorizontal,
} from 'lucide-react'
import { useBasket } from '../basket/Basket'
import { total } from '@/domain/procurement/basket'
import { basketCopy } from '@/domain/procurement/basketCopy'
import { labels } from './copy'
import type { Locale } from '@/utilities/locales'
import type { ProductContext } from '../floating/tools'
export function Dock({
  locale,
  path,
  product,
  contact,
}: {
  locale: Locale
  path: string
  product: ProductContext | null
  contact?: () => void
}) {
  const [, show] = useOptions()
  const t = labels[locale],
    { items } = useBasket()
  const [typing, set] = useState(false)
  useEffect(() => {
    const change = () =>
      set(!!document.activeElement?.matches('input,textarea,[contenteditable=true]'))
    document.addEventListener('focusin', change)
    document.addEventListener('focusout', change)
    return () => {
      document.removeEventListener('focusin', change)
      document.removeEventListener('focusout', change)
    }
  }, [])
  const [atForm, setAtForm] = useState(false)
  useEffect(() => {
    if (path !== '/rfq/basket' || !items.length) return
    const form = document.querySelector('[data-testid="rfq-form"]')
    if (!form) return
    const watch = new IntersectionObserver(([entry]) => setAtForm(entry.isIntersecting))
    watch.observe(form)
    return () => watch.disconnect()
  }, [path, items.length])
  if (typing || path === '/rfq') return null
  if (path === '/rfq/basket' && items.length > 0) {
    if (atForm) return null
    return (
      <nav
        data-testid="mobile-dock"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 border-t border-neutral-200 bg-white px-4 pt-2 md:hidden"
      >
        <strong className="text-sm">
          {items.length} SKU · {basketCopy[locale].total} {total(items)}
        </strong>
        <button
          className="min-h-11 rounded-xl bg-neutral-950 px-5 font-semibold text-white"
          onClick={() =>
            document.querySelector('[data-testid="rfq-form"]')?.scrollIntoView({ block: 'start' })
          }
        >
          {t.quote}
        </button>
      </nav>
    )
  }
  const url = '/' + locale
  const links = [
    ['', House],
    ['/products', LayoutGrid],
    ['/search', Search],
    ['/rfq/basket', ShoppingBasket],
  ] as const
  const buy = product && path.startsWith('/products/')
  const item =
    'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium text-neutral-600 aria-current:text-neutral-950 aria-current:font-bold'
  return (
    <nav
      data-testid="mobile-dock"
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-x-0 bottom-0 z-30 flex items-stretch gap-1 border-t border-neutral-200 bg-white px-2 pt-2 shadow-xl md:hidden"
    >
      {links.map(([href, Icon], i) =>
        buy && i !== 3 ? null : (
          <Link
            prefetch={false}
            key={i}
            href={url + href}
            className={item}
            aria-current={path === (href || '/') ? 'page' : undefined}
          >
            <Icon size={20} />
            <bdi>
              {[t.home, t.products, t.search, t.basket][i]}
              {i === 3 && items.length ? ' · ' + items.length : ''}
            </bdi>
          </Link>
        ),
      )}
      {contact && (
        <button type="button" className={item} data-testid="mobile-contact" onClick={contact}>
          <MessagesSquare size={20} />
          {t.contact}
        </button>
      )}
      {buy && (
        <>
          <button
            type="button"
            className="flex items-center justify-center gap-1 rounded-xl bg-neutral-100 px-3 text-sm font-semibold"
            data-testid="mobile-options"
            onClick={() => show('pick')}
          >
            <SlidersHorizontal size={16} />
            {t.choose}
          </button>
          <Link
            prefetch={false}
            className="grid place-items-center rounded-xl bg-neutral-950 px-4 text-sm font-semibold text-white"
            href={
              url +
              '/rfq?' +
              new URLSearchParams({
                product: String(product.id),
                quantity: String(product.quantity),
                ...(product.sku ? { sku: product.sku.code } : {}),
              })
            }
          >
            {t.quote}
          </Link>
        </>
      )}
    </nav>
  )
}
