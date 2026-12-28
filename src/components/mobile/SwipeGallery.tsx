'use client'
import { useState } from 'react'
import type { Locale } from '@/utilities/locales'
import { labels } from './copy'
export function SwipeGallery({
  photos,
  alt,
  locale,
  onSwipe,
}: {
  photos: Array<{ src: string; srcSet?: string | null }>
  alt: string
  locale: Locale
  onSwipe: () => void
}) {
  const [slide, setSlide] = useState(0)
  return (
    <>
      <section
        data-testid="swipe-gallery"
        aria-label={labels[locale].swipe}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
        onScroll={(e) => {
          onSwipe()
          const el = e.currentTarget
          setSlide(Math.round(Math.abs(el.scrollLeft) / el.clientWidth))
        }}
      >
        {photos.map((photo) => (
          <picture key={photo.src} className="block h-full w-full shrink-0 snap-center">
            <img
              draggable={false}
              src={photo.src}
              srcSet={photo.srcSet || undefined}
              sizes={photo.srcSet ? '(max-width: 767px) 100vw, 33vw' : undefined}
              loading="lazy"
              decoding="async"
              alt={alt}
              className="h-full w-full object-cover"
            />
          </picture>
        ))}
      </section>
      <small
        className="pointer-events-none absolute end-2 bottom-2 rounded-full bg-black/70 px-2 py-1 text-xs text-white"
        dir="ltr"
      >
        {slide + 1} / {photos.length}
      </small>
    </>
  )
}
