'use client'
import { Toast } from '@astryxdesign/core/Toast'
import { usePathname } from 'next/navigation'
import { feedback } from '@/components/feedback/words'
import { describe, type Notice } from '@/components/feedback/model'
import { dirOf } from '@/utilities/locales'
import { record } from '@/components/journey/session'
import { createContext, useContext, useState, useRef, useEffect, type ReactNode } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { ShoppingBasket } from 'lucide-react'
import type { Locale } from '@/utilities/locales'
import { basketCopy } from '@/domain/procurement/basketCopy'
import { basketSchema, lineKey, type BasketItem } from '@/domain/procurement/basket'

const key = 'meridian.rfq.v1'
const Context = createContext<{
  items: BasketItem[]
  ready: boolean
  volatile: boolean
  save: (next: BasketItem[], notice?: Notice) => void
  dismiss: () => void
} | null>(null)
export function BasketProvider({ children }: { children: ReactNode }) {
  const [action, notify] = useState<
    (Notice & { before: BasketItem[]; after: BasketItem[]; id: number }) | null
  >(null)
  const serial = useRef(0)
  const path = usePathname()
  const dismiss = () => notify(null)
  useEffect(() => {
    notify(null)
  }, [path])
  const [items, setItems] = useState<BasketItem[]>([])
  const [ready, setReady] = useState(false)
  const [volatile, setVolatile] = useState(false)
  useEffect(() => {
    function read() {
      try {
        const data = basketSchema.safeParse(JSON.parse(localStorage.getItem(key) || '[]'))
        notify(null)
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
  function save(next: BasketItem[], notice?: Notice) {
    notify(notice ? { ...notice, before: items, after: next, id: ++serial.current } : null)
    setItems(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setVolatile(false)
    } catch {
      setVolatile(true)
    }
  }
  const f = action && feedback[action.locale]
  function undo() {
    if (!action || items !== action.after) return
    if (!volatile) {
      try {
        const current = localStorage.getItem(key) ?? '[]'
        if (current !== JSON.stringify(action.after)) {
          dismiss()
          return
        }
      } catch {
        dismiss()
        return
      }
    }
    save(action.before)
  }
  return (
    <Context.Provider value={{ items, ready, volatile, save, dismiss }}>
      {children}
      {action && f && items === action.after && (
        <aside
          role="status"
          dir={dirOf(action.locale)}
          key={action.id}
          data-testid="basket-toast"
          className={
            'fixed inset-x-3 z-50 flex justify-end sm:left-auto sm:right-6 sm:max-w-md ' +
            (path.endsWith('/products')
              ? 'bottom-36 sm:bottom-24'
              : path.includes('/products/')
                ? 'bottom-24'
                : 'bottom-20 sm:bottom-6')
          }
        >
          <Toast
            type="info"
            isAutoHide
            autoHideDuration={8000}
            onDismiss={() => notify((current) => (current?.id === action.id ? null : current))}
            body={
              <section className="grid min-w-0 gap-1">
                <strong>✓ {action.removed ? f.removed : f.added}</strong>
                <bdi className="break-words text-sm">{action.label}</bdi>
                {!action.removed && (
                  <a
                    href={'/' + action.locale + '/rfq/basket'}
                    className="w-fit underline underline-offset-4"
                  >
                    {f.view} ↗
                  </a>
                )}
                {volatile && <small>{basketCopy[action.locale].storage}</small>}
              </section>
            }
            endContent={
              <Button
                size="sm"
                label={f.undo}
                data-testid={action.removed ? 'undo-remove' : 'undo-add'}
                onClick={undo}
              />
            }
          />
        </aside>
      )}
    </Context.Provider>
  )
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
export function AddToBasket({
  item,
  onAdded,
}: {
  item: BasketItem
  onAdded?: (before: BasketItem[], after: BasketItem[]) => void
}) {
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
      save(parsed.data, { locale: item.locale, label: describe(item) })
      onAdded?.(items, parsed.data)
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
