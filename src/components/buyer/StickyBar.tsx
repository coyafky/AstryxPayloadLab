'use client'
import { useEffect, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { useBuyerTools } from './Settings'
import { basketCopy } from '@/domain/procurement/basketCopy'
import type { Locale } from '@/utilities/locales'

export function StickyBar({
  locale,
  href,
  title,
  quantity,
  cta,
  sku,
}: {
  locale: Locale
  href: string
  title: string
  quantity: number
  cta: string
  sku?: string
}) {
  const tools = useBuyerTools()
  const [show, set] = useState(false)
  useEffect(() => {
    if (tools.sticky === false) return
    const button = document.querySelector('[data-testid="pdp-rfq-cta"]')
    if (!button) return
    const update = () => set(button.getBoundingClientRect().bottom < 0)
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [tools.sticky])
  if (!show || tools.sticky === false) return null
  return (
    <aside
      className="hidden md:block fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white shadow-xl"
      data-testid="sticky-inquiry"
    >
      <section className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <section className="min-w-0">
          <p className="truncate text-sm font-semibold">{title}</p>
          <small className="block truncate">
            {sku} · {basketCopy[locale].qty} {quantity}
          </small>
        </section>
        <section className="flex shrink-0 gap-2">
          <a
            className="hidden self-center text-sm underline sm:block"
            href={'/' + locale + '/rfq/basket'}
          >
            {basketCopy[locale].title}
          </a>
          <Button href={href} label={tools.stickyLabel || cta} />
        </section>
      </section>
    </aside>
  )
}
