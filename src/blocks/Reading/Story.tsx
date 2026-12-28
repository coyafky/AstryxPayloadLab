'use client'
import { useId, useState, useRef, useEffect } from 'react'
import { TabList, Tab } from '@astryxdesign/core/TabList'
import { Button } from '@astryxdesign/core/Button'
import type { InteractiveStoryBlock as Story, ReadingMetricsBlock } from '@/payload-types'
import type { Locale } from '@/utilities/locales'

type Entry = Story['entries'][number]
const controls = {
  zh: ['上一个', '下一个'],
  en: ['Previous', 'Next'],
  th: ['ก่อนหน้า', 'ถัดไป'],
  ar: ['السابق', 'التالي'],
}
const number = (i: number) => String(i + 1).padStart(2, '0')
function Picture({
  item,
  style = 'aspect-4/3 w-full rounded-xl object-cover',
}: {
  item: Entry
  style?: string
}) {
  const file = item.image
  if (!file || typeof file === 'number' || !file.url) return null
  return (
    <img
      src={file.sizes?.medium?.url || file.url}
      alt={file.alt || item.title}
      loading="lazy"
      className={style}
    />
  )
}
function Intro({ heading, intro }: { heading: string; intro?: string | null }) {
  return (
    <header className="mb-5 grid gap-2">
      <h2 className="text-2xl font-semibold tracking-tight">{heading}</h2>
      {intro && <p className="text-sm leading-relaxed text-neutral-600">{intro}</p>}
    </header>
  )
}
function Text({ item }: { item: Entry }) {
  return (
    <section className="grid content-center gap-2">
      <h3 className="text-lg font-semibold">{item.title}</h3>
      <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-600">{item.detail}</p>
    </section>
  )
}
function Switch({ block: b }: { block: Story }) {
  const [i, set] = useState(0)
  const current = b.entries[i] ?? b.entries[0]
  const id = useId()
  if (b.mode === 'timeline')
    return (
      <section className="grid items-center gap-6 md:grid-cols-2">
        <nav aria-label={b.heading} className="grid border-s border-neutral-300">
          {b.entries.map((item, j) => (
            <button
              type="button"
              key={item.id ?? j}
              aria-pressed={i === j}
              aria-controls={id}
              onClick={() => set(j)}
              className="flex cursor-pointer items-center gap-4 border-s-2 border-transparent px-4 py-4 text-start text-sm font-semibold text-neutral-500 hover:bg-neutral-50 aria-pressed:border-neutral-950 aria-pressed:bg-neutral-100 aria-pressed:text-neutral-950"
            >
              <small className="font-mono">{number(j)}</small>
              {item.title}
            </button>
          ))}
        </nav>
        <section id={id} aria-live="polite" className="grid gap-4">
          <Picture item={current} />
          <Text item={current} />
        </section>
      </section>
    )
  return (
    <section className="grid min-w-0 gap-5">
      <TabList role="tablist" hasDivider value={String(i)} onChange={(v) => set(Number(v))}>
        {b.entries.map((item, j) => (
          <Tab key={item.id ?? j} value={String(j)} label={item.title} panelId={id + j} />
        ))}
      </TabList>
      {b.entries.map((item, j) => (
        <section
          key={item.id ?? j}
          id={id + j}
          role="tabpanel"
          aria-label={item.title}
          hidden={i !== j}
        >
          {i === j && (
            <section className="grid items-center gap-6 md:grid-cols-2">
              <Picture item={item} />
              <Text item={item} />
            </section>
          )}
        </section>
      ))}
    </section>
  )
}
function Rail({ block: b, locale }: { block: Story; locale: Locale }) {
  const ref = useRef<HTMLOListElement>(null)
  const [edges, set] = useState({ start: true, end: false })
  const rtl = locale === 'ar'
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const x = Math.abs(el.scrollLeft)
      set({ start: x < 2, end: x >= el.scrollWidth - el.clientWidth - 2 })
    }
    const observer = new ResizeObserver(update)
    observer.observe(el)
    el.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [b.entries])
  const shift = (direction: number) => {
    const el = ref.current
    if (!el?.firstElementChild) return
    const width =
      el.firstElementChild.getBoundingClientRect().width +
      parseFloat(getComputedStyle(el).columnGap)
    el.scrollBy({
      left: width * direction * (rtl ? -1 : 1),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <>
      <ol
        ref={ref}
        aria-label={b.heading}
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4"
      >
        {b.entries.map((item, i) => (
          <li
            key={item.id ?? i}
            className="grid w-4/5 shrink-0 snap-start content-start gap-3 sm:w-2/5 lg:w-1/3"
          >
            <Picture item={item} />
            <Text item={item} />
          </li>
        ))}
      </ol>
      <footer className="mt-3 flex justify-end gap-2">
        {controls[locale].map((label, i) => (
          <Button
            key={label}
            size="sm"
            label={label}
            isDisabled={i ? edges.end : edges.start}
            onClick={() => shift(i ? 1 : -1)}
          />
        ))}
      </footer>
    </>
  )
}
function Accordion({ block: b }: { block: Story }) {
  const [active, set] = useState(0)
  const id = useId()
  return (
    <section className="flex flex-col gap-2 md:flex-row">
      {b.entries.map((item, i) => (
        <section
          key={item.id ?? i}
          className={
            'relative isolate overflow-hidden rounded-2xl bg-neutral-100 motion-safe:transition-all motion-safe:duration-500 ' +
            (active === i ? 'md:flex-4' : 'md:flex-1')
          }
        >
          <Picture item={item} style="absolute inset-0 -z-10 h-full w-full object-cover" />
          <button
            type="button"
            aria-controls={id + i}
            aria-expanded={active === i}
            onClick={() => set(active === i ? -1 : i)}
            className={
              'flex w-full cursor-pointer flex-col items-start justify-between gap-3 bg-linear-to-t from-black/85 via-black/10 to-black/20 p-4 text-start text-white md:min-h-80 ' +
              (active === i ? 'min-h-64' : 'min-h-20')
            }
          >
            <bdi className="rounded-full bg-neutral-950 px-3 py-1 font-mono text-xs">
              {number(i)}　{active === i ? '−' : '+'}
            </bdi>
            <strong className="break-words text-base">{item.title}</strong>
          </button>
          <p
            id={id + i}
            hidden={active !== i}
            className="bg-neutral-950 p-4 text-sm leading-relaxed text-white"
          >
            {item.detail}
          </p>
        </section>
      ))}
    </section>
  )
}
export function StoryBlock({ block: b, locale }: { block: Story; locale: Locale }) {
  if (!b.entries?.length) return null
  return (
    <section data-story={b.mode} className="min-w-0">
      <Intro {...b} />
      {(b.mode === 'tabs' || b.mode === 'timeline') && <Switch block={b} />}
      {b.mode === 'rail' && <Rail block={b} locale={locale} />}
      {b.mode === 'accordion' && <Accordion block={b} />}
      {b.mode === 'bento' && (
        <section className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {b.entries.map((item, i) => (
            <figure
              key={item.id ?? i}
              className={
                'relative isolate flex items-end overflow-hidden rounded-2xl bg-neutral-800 ' +
                (i % 3 === 0 ? 'min-h-64 md:col-span-2' : 'min-h-48')
              }
            >
              <Picture item={item} style="absolute inset-0 -z-10 h-full w-full object-cover" />
              <figcaption className="w-full bg-linear-to-t from-black/90 via-black/65 to-transparent px-5 pt-16 pb-5 text-white">
                <strong className="text-lg text-white">{item.title}</strong>
                <p className="mt-1 text-sm leading-relaxed text-white">{item.detail}</p>
              </figcaption>
            </figure>
          ))}
        </section>
      )}
      {b.mode === 'stack' && (
        <ol className="grid gap-8 pb-12">
          {b.entries.map((item, i) => (
            <li
              key={item.id ?? i}
              className={
                'grid items-center gap-5 rounded-2xl border border-neutral-200 bg-white p-5 shadow-md motion-safe:sticky md:grid-cols-2 ' +
                ['top-36', 'top-40', 'top-44', 'top-48'][Math.min(i, 3)]
              }
            >
              <section className="grid gap-6">
                <small className="font-mono text-neutral-500">
                  {number(i)} / {number(b.entries.length - 1)}
                </small>
                <Text item={item} />
              </section>
              <Picture
                item={item}
                style="aspect-video w-full rounded-xl object-cover md:aspect-4/3"
              />
            </li>
          ))}
        </ol>
      )}
      {b.mode === 'disclosure' && (
        <section className="divide-y divide-neutral-200 border-y border-neutral-200">
          {b.entries.map((item, i) => (
            <details key={item.id ?? i} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium">
                {item.title}
                <b aria-hidden className="text-xl font-normal group-open:rotate-45">
                  +
                </b>
              </summary>
              <p className="my-3 whitespace-pre-line text-sm leading-relaxed text-neutral-600">
                {item.detail}
              </p>
              <Picture item={item} style="w-full max-w-md rounded-xl" />
            </details>
          ))}
        </section>
      )}
      {b.mode === 'navigation' && (
        <nav aria-label={b.heading} className="grid gap-4 sm:grid-cols-3">
          {b.entries.map((item, i) => (
            <a
              key={item.id ?? i}
              className="group grid content-start gap-3 rounded-xl hover:underline"
              href={item.destination ? '/' + locale + item.destination : undefined}
            >
              <figure className="overflow-hidden rounded-xl">
                <Picture
                  item={item}
                  style="aspect-4/3 w-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105"
                />
              </figure>
              <strong>{item.title} ↗</strong>
              <p className="text-sm text-neutral-600">{item.detail}</p>
            </a>
          ))}
        </nav>
      )}
    </section>
  )
}
export function Metrics({ block: b, locale }: { block: ReadingMetricsBlock; locale: Locale }) {
  const ref = useRef<HTMLElement>(null)
  const [ratio, set] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (
      !el ||
      !('IntersectionObserver' in window) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    let raf = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.max(0, Math.min(1, (now - start) / 1000))
          set(1 - (1 - t) ** 3)
          if (t < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.15 },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 8 })
  return (
    <section data-story="metrics" ref={ref}>
      <Intro {...b} />
      <dl className="grid grid-cols-2 gap-6 rounded-2xl bg-neutral-950 p-6 text-white md:grid-cols-3">
        {b.metrics?.map((item, i) => (
          <section key={item.id ?? i} className="flex flex-col-reverse gap-2">
            <dt className="text-sm text-neutral-300">{item.title}</dt>
            <dd
              aria-label={format.format(item.value) + (item.unit ?? '')}
              className="text-4xl font-semibold text-white tabular-nums md:text-5xl"
            >
              {format.format(ratio === 1 ? item.value : Math.floor(item.value * ratio))}{' '}
              <small className="text-sm">{item.unit}</small>
            </dd>
          </section>
        ))}
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-neutral-600">{b.source}</p>
    </section>
  )
}
