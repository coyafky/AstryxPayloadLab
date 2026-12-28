'use client'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import type { WheelStudioBlock as Studio, Media } from '@/payload-types'
import type { Locale } from '@/utilities/locales'
import { studioCopy } from './studioCopy'
import { clamp, seekFrame, frameCrop, validGridSize } from './frames'
import { StudioGallery } from './StudioGallery'

function source(m: Media | number | undefined) {
  return typeof m === 'object' ? m?.url : null
}
type Sheet = Studio['spin']

function Sprite({
  sheet,
  frame,
  x = 50,
  y = 50,
  zoom = 1,
  label,
  error,
}: {
  sheet: Sheet
  frame: number
  x?: number
  y?: number
  zoom?: number
  label: string
  error: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const url = source(sheet.atlas)
  const [image, load] = useState<HTMLImageElement | null>(null)
  const [failed, fail] = useState(false)
  useEffect(() => {
    if (!url) return
    const img = new Image()
    fail(false)
    let active = true
    load(null)
    img.src = url
    img.decode().then(
      () => {
        if (active) load(img)
      },
      () => {
        if (active) fail(true)
      },
    )
    return () => {
      active = false
    }
  }, [url])
  useEffect(() => {
    const c = canvas.current
    if (!image || !c) return
    const w = image.naturalWidth / sheet.columns,
      h = image.naturalHeight / sheet.rows
    const { left, top, size } = frameCrop(sheet, frame, x, y, zoom)
    if (c.width !== w || c.height !== h) {
      c.width = w
      c.height = h
    }
    c.getContext('2d')?.drawImage(image, left * w, top * h, w * size, h * size, 0, 0, w, h)
  }, [sheet, image, frame, x, y, zoom])
  if (!url || failed) return <p role="alert">{error}</p>
  return (
    <section className="relative" aria-busy={!image}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        width={720}
        height={540}
        className="block w-full rounded-2xl bg-neutral-100 object-contain"
      />
      {!image && (
        <progress className="absolute inset-0 m-auto w-1/3 accent-neutral-900" aria-label={label} />
      )}
    </section>
  )
}
function Turntable({ sheet, explode, t }: { sheet: Sheet; explode: boolean; t: string[] }) {
  const count = sheet.columns * sheet.rows,
    last = count - 1,
    start = explode ? 0 : Math.round(count / 12) % count
  const [frame, set] = useState(start)
  const drag = useRef<{ x: number; i: number } | null>(null)
  const request = useRef(0)
  const stop = () => cancelAnimationFrame(request.current)
  useEffect(() => () => cancelAnimationFrame(request.current), [])
  function go(n: number) {
    stop()
    set(seekFrame(n, count, explode))
  }
  function animate() {
    stop()
    const end = frame === last ? 0 : last,
      begin = performance.now()
    function tick(now: number) {
      const q = matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 1
        : clamp((now - begin) / 850, 1)
      set(Math.round(frame + (end - frame) * q))
      if (q < 1) request.current = requestAnimationFrame(tick)
    }
    request.current = requestAnimationFrame(tick)
  }
  const label = t[explode ? 2 : 0]
  return (
    <section className="grid gap-3" dir="ltr">
      <figure
        data-testid="studio-drag"
        className="cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          stop()
          drag.current = { x: e.clientX, i: frame }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d || !e.isPrimary) return
          go(d.i + Math.round(((e.clientX - d.x) * count) / e.currentTarget.clientWidth))
        }}
        onLostPointerCapture={() => (drag.current = null)}
      >
        <Sprite sheet={sheet} frame={frame} label={label} error={t[19]} />
      </figure>
      <footer className="flex items-center gap-3">
        <output className="w-14 font-mono text-sm">
          {explode
            ? Math.round((frame / Math.max(1, last)) * 100) + '%'
            : Math.round((frame / count) * 360) + '°'}
        </output>
        <input
          type="range"
          aria-label={label}
          className="min-w-0 flex-1 accent-neutral-900"
          min={0}
          max={last}
          value={frame}
          onKeyDown={(e) => {
            if (!explode && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
              e.preventDefault()
              go(frame + (e.key === 'ArrowLeft' ? -1 : 1))
            }
          }}
          onChange={(e) => go(e.target.valueAsNumber)}
        />
        <Button
          size="sm"
          label={explode ? (frame === last ? t[12] : t[11]) : t[10]}
          onClick={explode ? animate : () => go(start)}
        />
      </footer>
    </section>
  )
}
function Dimensions({ b, t }: { b: Studio; t: string[] }) {
  const [index, pick] = useState(0)
  const line = b.lines?.[index] ?? b.lines?.[0],
    src = source(b.drawing)
  if (!line || !src) return <p>{t[19]}</p>
  const { x1, y1, x2, y2 } = line
  return (
    <section className="grid gap-3">
      <figure className="relative overflow-hidden rounded-2xl" dir="ltr">
        <img className="block w-full" src={src} alt={line.title} />
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {['text-white', 'text-blue-700'].map((className, i) => (
            <g
              key={className}
              className={className}
              stroke="currentColor"
              fill="currentColor"
              strokeWidth={i ? 0.55 : 1.25}
            >
              <line x1={x1} y1={y1} x2={x2} y2={y2} />
              <circle cx={x1} cy={y1} r=".8" />
              <circle cx={x2} cy={y2} r=".8" />
            </g>
          ))}
        </svg>
        <figcaption
          className="absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
          dir="auto"
        >
          {line.title}
        </figcaption>
      </figure>
      <footer className="flex flex-wrap gap-2">
        {b.lines.map((l, i) => (
          <Button
            key={l.id ?? i}
            label={l.title}
            size="sm"
            variant={index === i ? 'primary' : 'secondary'}
            onClick={() => pick(i)}
          />
        ))}
      </footer>
    </section>
  )
}
function Story({ b, t }: { b: Studio; t: string[] }) {
  const holder = useRef<HTMLElement>(null)
  const [progress, set] = useState(0)
  const scenes = b.scenes ?? []
  useEffect(() => {
    const el = holder.current
    if (!el) return
    let raf = 0
    function update() {
      if (!el?.firstElementChild) return
      const r = el.getBoundingClientRect()
      set(
        clamp(
          (parseFloat(getComputedStyle(el.firstElementChild).top) - r.top) /
            Math.max(1, r.height - (el.firstElementChild?.clientHeight ?? 0)),
          1,
        ),
      )
    }
    const read = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [])
  if (!scenes.length) return null
  const cursor = progress * (scenes.length - 1),
    i = Math.floor(cursor),
    a = scenes[i],
    c = scenes[i + 1] ?? a
  const reduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const mix = (key: 'frame' | 'x' | 'y' | 'zoom') =>
    reduced ? scenes[Math.round(cursor)][key] : a[key] + (c[key] - a[key]) * (cursor - i)
  const active = Math.round(cursor)
  return (
    <section ref={holder} data-testid="studio-story" className="after:block after:h-screen">
      <figure className="sticky top-40 grid gap-3">
        <Sprite
          sheet={b.spin}
          label={t[4]}
          error={t[19]}
          frame={(mix('frame') * (b.spin.columns * b.spin.rows - 1)) / 100}
          x={mix('x')}
          y={mix('y')}
          zoom={mix('zoom')}
        />
        <figcaption className="flex items-center justify-between gap-3 font-semibold">
          <bdi>
            0{active + 1}　{scenes[active].title}
          </bdi>
          <progress className="w-1/3 accent-neutral-900" aria-label={t[4]} value={progress} />
        </figcaption>
      </figure>
    </section>
  )
}
export function WheelStudio({ block: b, locale }: { block: Studio; locale: Locale }) {
  const [mode, select] = useState(0),
    t = studioCopy[locale]
  if (
    [b.spin, b.assembly].some(
      (s) => !s || validGridSize(s.rows) !== true || validGridSize(s.columns) !== true,
    )
  )
    return <p role="alert">{t[19]}</p>
  return (
    <section data-testid="wheel-studio" className="grid gap-5">
      <header className="grid gap-2">
        <h2 className="text-2xl font-semibold tracking-tight">{b.heading}</h2>
        <p className="text-sm text-neutral-600">{b.intro}</p>
      </header>
      <section className="grid min-w-0 items-start gap-5 md:grid-cols-3">
        <aside className="grid min-w-0 gap-4 md:sticky md:top-40 md:order-last">
          <nav aria-label={b.heading} className="flex flex-wrap gap-2 md:grid">
            {t.slice(0, 5).map((name, i) => (
              <button
                type="button"
                key={i}
                data-testid={'studio-mode-' + i}
                aria-pressed={mode === i}
                onClick={(e) => {
                  if (mode === 4 && i !== 4)
                    e.currentTarget
                      .closest('[data-testid="wheel-studio"]')
                      ?.parentElement?.scrollIntoView({ block: 'start' })
                  select(i)
                }}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-neutral-200 px-3 py-2 text-start text-sm font-medium hover:border-neutral-500 aria-pressed:border-neutral-900 aria-pressed:bg-neutral-900 aria-pressed:text-white md:py-4"
              >
                <small className="hidden font-mono md:block">0{i + 1}</small>
                {name}
              </button>
            ))}
          </nav>
          <p className="text-sm leading-relaxed text-neutral-600">{t[5 + mode]}</p>
        </aside>
        <section className="min-w-0 md:col-span-2">
          {mode === 0 && <Turntable sheet={b.spin} explode={false} t={t} />}
          {mode === 1 && <StudioGallery b={b} t={t} />}
          {mode === 2 && <Turntable sheet={b.assembly} explode t={t} />}
          {mode === 3 && <Dimensions b={b} t={t} />}
          {mode === 4 && <Story b={b} t={t} />}
        </section>
      </section>
    </section>
  )
}
