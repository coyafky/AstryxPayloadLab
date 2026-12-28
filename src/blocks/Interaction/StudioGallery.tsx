'use client'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import type { WheelStudioBlock } from '@/payload-types'
import { VideoFacade } from '@/components/Media/VideoFacade'

export function StudioGallery({ b, t }: { b: WheelStudioBlock; t: string[] }) {
  const items = [
    ...(b.finishes ?? []).map((f) => ({ title: f.title, tone: f.tone, asset: f.photo })),
    ...(b.gallery ?? []).map((a) => ({ ...a, tone: '' })),
  ].flatMap((f) =>
    typeof f.asset === 'object' && f.asset?.url
      ? [{ ...f, src: f.asset.url, video: f.asset.mimeType?.startsWith('video/') }]
      : [],
  )
  const [index, set] = useState(0),
    [zoom, scale] = useState(1),
    [full, show] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const current = items[index] ?? items[0]
  const gesture = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const stage = useRef<HTMLElement>(null)
  const change = (next: number) => {
    scale(1)
    set((next + items.length) % items.length)
  }
  useEffect(() => {
    if (!full) return
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.current?.showModal()
    return () => {
      document.body.style.overflow = old
    }
  }, [full])
  useEffect(() => {
    const el = stage.current
    if (el) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
    }
  }, [zoom, index, full])
  if (!current) return <p>{t[19]}</p>
  const close = () => {
    dialog.current?.close()
    show(false)
    scale(1)
  }
  const media = current.video ? (
    <VideoFacade
      key={current.src}
      src={current.src}
      title={current.title}
      label={current.title}
      className="h-full w-full"
      videoClassName="h-full w-full bg-black object-contain"
      testId="studio-video"
    />
  ) : (
    <figure
      ref={stage}
      dir="ltr"
      data-testid="studio-photo"
      className={
        zoom > 1
          ? 'h-full w-full touch-none cursor-move overflow-hidden'
          : 'h-full w-full touch-pan-y cursor-zoom-in overflow-hidden'
      }
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return
        const el = e.currentTarget
        gesture.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop }
        el.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const g = gesture.current
        if (!g || zoom === 1) return
        e.currentTarget.scrollLeft = g.left + g.x - e.clientX
        e.currentTarget.scrollTop = g.top + g.y - e.clientY
      }}
      onPointerCancel={() => (gesture.current = null)}
      onPointerUp={(e) => {
        const g = gesture.current
        gesture.current = null
        if (!g) return
        const dx = e.clientX - g.x,
          dy = e.clientY - g.y
        if (zoom === 1 && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy))
          change(index + (dx < 0 ? 1 : -1))
        else if (Math.hypot(dx, dy) < 7) {
          if (!full) show(true)
          else scale(zoom === 1 ? 2 : 1)
        }
      }}
    >
      <img
        alt={current.title}
        src={current.src}
        draggable={false}
        className="block max-h-none max-w-none select-none object-contain"
        ref={(el) => {
          if (el) {
            el.style.width = el.style.height = zoom * 100 + '%'
          }
        }}
      />
    </figure>
  )
  return (
    <section data-testid="studio-gallery" className="grid gap-3">
      <section className="aspect-4/3 min-h-0 overflow-hidden rounded-2xl bg-neutral-100">
        {!full && media}
      </section>
      <header className="flex items-center justify-between gap-2">
        <strong aria-live="polite">{current.title}</strong>
        <Button label={t[13]} size="sm" data-testid="studio-full" onClick={() => show(true)} />
      </header>
      <nav aria-label={t[1]} className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <button
            key={i}
            type="button"
            data-testid={'studio-media-' + i}
            aria-pressed={index === i}
            onClick={() => change(i)}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 p-2 text-sm aria-pressed:border-neutral-950 aria-pressed:ring-1 aria-pressed:ring-neutral-950"
          >
            {item.tone ? (
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="11" fill={item.tone} />
              </svg>
            ) : item.video ? (
              '▶'
            ) : (
              <img className="size-7 rounded object-cover" src={item.src} alt="" />
            )}
            {item.title}
          </button>
        ))}
      </nav>
      {full && (
        <dialog
          ref={dialog}
          aria-label={t[1]}
          className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-neutral-950 p-0 text-white backdrop:bg-black"
          onCancel={close}
          onKeyDown={(e) => {
            if (e.target instanceof HTMLVideoElement) return
            if (e.key === 'ArrowRight') change(index + 1)
            if (e.key === 'ArrowLeft') change(index - 1)
          }}
        >
          <section className="flex h-full flex-col gap-3 p-4">
            <header className="flex items-center justify-between gap-2">
              <strong>
                {index + 1} / {items.length}　{current.title}
              </strong>
              <section className="rounded-lg bg-white text-neutral-950">
                <Button label={t[14]} size="sm" onClick={close} />
              </section>
            </header>
            <section className="min-h-0 flex-1">{media}</section>
            <footer
              dir="ltr"
              className="mx-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl bg-white p-2 text-neutral-950"
            >
              <Button size="sm" label="←" aria-label={t[15]} onClick={() => change(index - 1)} />
              {!current.video && (
                <>
                  <Button
                    size="sm"
                    label="−"
                    aria-label={t[18]}
                    isDisabled={zoom <= 1}
                    onClick={() => scale(zoom - 0.5)}
                  />
                  <output>{zoom * 100}%</output>
                  <Button
                    size="sm"
                    label="+"
                    aria-label={t[17]}
                    isDisabled={zoom >= 4}
                    onClick={() => scale(zoom + 0.5)}
                  />
                </>
              )}
              <Button size="sm" label="→" aria-label={t[16]} onClick={() => change(index + 1)} />
            </footer>
          </section>
        </dialog>
      )}
    </section>
  )
}
