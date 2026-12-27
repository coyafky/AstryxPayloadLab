'use client'
import { record } from '@/components/journey/session'
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { ShoppingBasket } from 'lucide-react'
import type { Locale } from '@/utilities/locales'
import { basketCopy } from './copy'
import { basketSchema, lineKey, type BasketItem } from './model'

const key = 'meridian.rfq.v1'
const Context = createContext<{
  items: BasketItem[]
  ready: boolean
  volatile: boolean
  save: (next: BasketItem[]) => void
} | null>(null)
export function BasketProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BasketItem[]>([])
  const [ready, setReady] = useState(false)
  const [volatile, setVolatile] = useState(false)
  useEffect(() => {
    function read() {
      try {
        const data = basketSchema.safeParse(JSON.parse(localStorage.getItem(key) || '[]'))
        setItems(data.success ? data.data : [])
      } catch {
        setVolatile(true)
      }
      setReady(true)
    }
    read()
    function sync(e: StorageEvent) {
      if (e.key === key || e.key === null) read()
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  function save(next: BasketItem[]) {
    setItems(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setVolatile(false)
    } catch {
      setVolatile(true)
    }
  }
  return <Context.Provider value={{ items, ready, volatile, save }}>{children}</Context.Provider>
}
export function useBasket() {
  const value = useContext(Context)
  if (!value) throw new Error('Missing BasketProvider')
  return value
}
export function BasketLink({ locale }: { locale: Locale }) {
  const { items } = useBasket()
  const title = basketCopy[locale].title
  return (
    <Button
      data-testid="basket-link"
      href={`/${locale}/rfq/basket`}
      icon={<Icon icon={ShoppingBasket} />}
      size="sm"
      variant="secondary"
      label={String(items.length)}
      aria-label={title + ' · ' + items.length}
    />
  )
}
export function AddToBasket({ item }: { item: BasketItem }) {
  const { items, ready, save, volatile } = useBasket()
  const [error, setError] = useState(false)
  const t = basketCopy[item.locale]
  const existing = items.find((i) => lineKey(i) === lineKey(item))
  function add() {
    const next = existing
      ? items.map((i) => (i === existing ? { ...item, quantity: i.quantity + item.quantity } : i))
      : [...items, item]
    const parsed = basketSchema.safeParse(next)
    setError(!parsed.success)
    if (parsed.success) {
      save(parsed.data)
      record(item.productId)
    }
  }
  return (
    <section className="grid gap-2 pt-2">
      <Button
        variant="secondary"
        isDisabled={!ready}
        label={t.add}
        onClick={add}
        data-testid={'basket-add-' + item.productId}
      />
      {existing && (
        <a className="text-center text-sm underline" href={`/${item.locale}/rfq/basket`}>
          {t.added} ({existing.quantity})
        </a>
      )}
      {error && <p role="alert">{t.limit}</p>}
      {volatile && <p role="alert">{t.storage}</p>}
    </section>
  )
}
