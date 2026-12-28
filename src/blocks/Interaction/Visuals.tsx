'use client'
import { useState, useEffect, useRef, useId } from 'react'
import type {
  ImageHotspotsBlock,
  ImageComparisonBlock,
  ManufacturingProcessBlock,
  Media,
} from '@/payload-types'

const media = (m?: Media | number | null) => (m && typeof m === 'object' ? m : null)
function Intro({ heading, intro }: { heading: string; intro?: string | null }) {
  return (
    <header className="mb-5 grid gap-2">
      <h2 className="text-2xl font-semibold tracking-tight">{heading}</h2>
      {intro && <p className="text-sm text-neutral-600">{intro}</p>}
    </header>
  )
}
export function Hotspots({ block: b }: { block: ImageHotspotsBlock }) {
  const [index, select] = useState(0)
  const img = media(b.image)
  const active = b.points?.[index] ?? b.points?.[0]
  const id = useId()
  if (!img?.url || !active) return null
  return (
    <section className="w-full" data-testid="hotspots">
      <Intro {...b} />
      <section className="grid items-center gap-5 md:grid-cols-3">
        <figure
          className="relative overflow-hidden rounded-2xl bg-neutral-100 md:col-span-2"
          dir="ltr"
        >
          <img src={img.url} alt={img.alt || b.heading} className="block w-full" />
          {b.points.map((p, i) => (
            <button
              type="button"
              key={p.id ?? i}
              aria-controls={id}
              aria-pressed={index === i}
              aria-label={p.title}
              onClick={() => select(i)}
              ref={(el) => {
                if (el) {
                  el.style.left = 'clamp(1.25rem, ' + p.x + '%, 100% - 1.25rem)'
                  el.style.top = 'clamp(1.25rem, ' + p.y + '%, 100% - 1.25rem)'
                }
              }}
              className="absolute grid size-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white text-sm font-bold text-neutral-950 shadow-lg ring-4 ring-white/50 aria-pressed:bg-neutral-950 aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              {i + 1}
            </button>
          ))}
        </figure>
        <section className="grid gap-5">
          <nav className="flex flex-wrap gap-2 md:grid" aria-label={b.heading}>
            {b.points.map((p, i) => (
              <button
                type="button"
                key={p.id ?? i}
                onClick={() => select(i)}
                aria-pressed={index === i}
                className="cursor-pointer rounded-lg border border-neutral-200 px-3 py-2 text-start text-sm font-medium aria-pressed:border-neutral-900 aria-pressed:bg-neutral-900 aria-pressed:text-white"
              >
                {String(i + 1).padStart(2, '0')}　{p.title}
              </button>
            ))}
          </nav>
          <article id={id} aria-live="polite" className="grid gap-2">
            <h3 className="text-lg font-semibold">{active.title}</h3>
            <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-600">
              {active.detail}
            </p>
          </article>
        </section>
      </section>
    </section>
  )
}

export function Comparison({ block: b }: { block: ImageComparisonBlock }) {
  const [split, set] = useState(b.split ?? 50)
  const left = media(b.before),
    right = media(b.after)
  const clip = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  if (!left?.url || !right?.url) return null
  const w = left.width || 4,
    h = left.height || 3
  return (
    <section data-testid="comparison" className="w-full">
      <Intro {...b} />
      <figure className="relative overflow-hidden rounded-2xl bg-neutral-100" dir="ltr">
        <svg
          className="block w-full"
          viewBox={'0 0 ' + w + ' ' + h}
          role="img"
          aria-label={b.beforeLabel + ' / ' + b.afterLabel}
        >
          <defs>
            <clipPath id={clip}>
              <rect width={(w * split) / 100} height={h} />
            </clipPath>
          </defs>
          <image href={right.url} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
          <image href={left.url} width={w} height={h} clipPath={'url(#' + clip + ')'} />
        </svg>
        <figcaption className="absolute inset-x-4 top-4 flex justify-between text-sm font-medium">
          <bdi className="rounded-full bg-white px-3 py-1">{b.beforeLabel}</bdi>
          <bdi className="rounded-full bg-white px-3 py-1">{b.afterLabel}</bdi>
        </figcaption>
        <output
          aria-hidden="true"
          ref={(el) => {
            if (el) el.style.left = split + '%'
          }}
          className="absolute inset-y-0 grid w-0.5 -translate-x-1/2 place-items-center bg-white shadow"
        >
          <b className="absolute grid size-11 place-items-center rounded-full bg-white text-xl text-neutral-950 shadow-lg">
            ↔
          </b>
        </output>
        <input
          type="range"
          min="0"
          max="100"
          value={split}
          aria-label={b.heading}
          aria-valuetext={
            b.beforeLabel + ' ' + split + '% · ' + b.afterLabel + ' ' + (100 - split) + '%'
          }
          onChange={(e) => set(e.target.valueAsNumber)}
          className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0 peer"
        />
        <aside
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl peer-focus-visible:ring-4 peer-focus-visible:ring-inset peer-focus-visible:ring-neutral-800"
        />
      </figure>
    </section>
  )
}

export function ProcessStory({ block: b }: { block: ManufacturingProcessBlock }) {
  const [active, set] = useState(0)
  const steps = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const update = () => {
      const nodes = Array.from(steps.current?.children ?? [])
      const target = window.innerHeight * 0.52
      set(
        nodes.reduce((best, node, i) => (node.getBoundingClientRect().top <= target ? i : best), 0),
      )
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [b.items])
  const current = b.items[active] ?? b.items[0]
  return (
    <section className="w-full" data-testid="process-story">
      <Intro {...b} />
      <section className="grid items-start gap-6 md:grid-cols-2">
        <figure className="sticky top-40 hidden md:block">
          <img
            className="aspect-video w-full rounded-2xl bg-neutral-100 object-contain"
            src={media(current.file)?.url ?? undefined}
            alt={current.title}
          />
          <figcaption className="mt-3 text-sm font-medium">
            {active + 1} / {b.items.length}　{current.title}
          </figcaption>
        </figure>
        <ol ref={steps} className="grid gap-8 md:gap-0">
          {b.items.map((s, i) => (
            <li
              key={s.id ?? i}
              aria-current={active === i ? 'step' : undefined}
              className="grid content-center gap-3 md:min-h-80 md:border-s-2 md:border-neutral-200 md:ps-6 md:aria-[current=step]:border-neutral-950"
            >
              <img
                className="w-full rounded-xl md:hidden"
                src={media(s.file)?.url ?? undefined}
                alt={s.title}
                loading="lazy"
              />
              <small className="font-mono text-neutral-500">{String(i + 1).padStart(2, '0')}</small>
              <h3 className="text-xl font-semibold">{s.title}</h3>
              <p className="leading-relaxed text-neutral-600">{s.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </section>
  )
}
