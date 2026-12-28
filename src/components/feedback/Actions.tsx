'use client'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { usePathname, useRouter } from 'next/navigation'
import type { Locale } from '@/utilities/locales'
import { feedback } from './words'
export function CopyAction({
  locale,
  label,
  value,
}: {
  locale: Locale
  label: string
  value: string
}) {
  const [status, set] = useState('')
  useEffect(() => {
    set('')
  }, [value])
  useEffect(() => {
    if (status) {
      const id = setTimeout(() => set(''), 3500)
      return () => clearTimeout(id)
    }
  }, [status])
  return (
    <section className="grid min-w-0 gap-1">
      <Button
        type="button"
        size="sm"
        label={label}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
            set(feedback[locale].copied)
          } catch {
            set(feedback[locale].failed)
          }
        }}
      />
      {status && (
        <output className="text-xs">
          {status}
          {status === feedback[locale].failed && (
            <bdi className="block select-all break-words">{value}</bdi>
          )}
        </output>
      )}
    </section>
  )
}
export function Back({ locale }: { locale: Locale }) {
  const path = usePathname()
  const router = useRouter()
  const previous = useRef('')
  const canGo = useRef(false)
  useEffect(() => {
    if (previous.current === path) return
    canGo.current =
      !!previous.current ||
      !!(
        document.referrer &&
        new URL(document.referrer).origin === location.origin &&
        history.length > 1
      )
    previous.current = path
  }, [path])
  if (!path.startsWith('/' + locale + '/')) return null
  const fallback =
    path.startsWith('/' + locale + '/products/') ||
    path.includes('/rfq') ||
    path.endsWith('/compare')
      ? '/' + locale + '/products'
      : '/' + locale
  return (
    <aside
      className="fixed start-4 bottom-24 z-20 rounded-full bg-white shadow-md"
      data-testid="floating-back"
    >
      <Button
        size="sm"
        label={(locale === 'ar' ? '→ ' : '← ') + feedback[locale].back}
        onClick={() => {
          if (canGo.current) router.back()
          else router.push(fallback)
        }}
      />
    </aside>
  )
}
export function ProgressivePhoto({
  src,
  srcSet,
  sizes,
  preview,
  alt,
  className,
  testId,
  loading,
  fetchPriority,
}: {
  src: string
  srcSet?: string | null
  sizes?: string
  preview?: string | null
  alt: string
  className: string
  testId?: string
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
}) {
  const [loaded, set] = useState('')
  const done = loaded === src
  return (
    <>
      {preview && !done && (
        <img
          loading="lazy"
          decoding="async"
          alt=""
          src={preview}
          className="absolute inset-0 h-full w-full scale-110 object-cover blur-md"
        />
      )}
      <img
        ref={(img) => {
          if (img?.complete && !done) set(src)
        }}
        src={src}
        srcSet={srcSet || undefined}
        sizes={srcSet ? sizes || '100vw' : undefined}
        alt={alt}
        draggable={false}
        data-testid={testId}
        loading={loading || (testId ? 'eager' : 'lazy')}
        decoding="async"
        fetchPriority={fetchPriority}
        onLoad={() => set(src)}
        onError={() => set(src)}
        className={
          className +
          ' relative motion-safe:transition-all motion-safe:duration-300 ' +
          (done ? 'opacity-100 blur-none' : 'opacity-30 blur-sm')
        }
      />
    </>
  )
}
