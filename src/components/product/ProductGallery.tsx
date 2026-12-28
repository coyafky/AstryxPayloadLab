'use client'

import { ProgressivePhoto } from '@/components/feedback/Actions'
import { shareURL } from '@/components/feedback/model'
import { feedback } from '@/components/feedback/words'
import { Button } from '@astryxdesign/core/Button'
import { useLightbox } from '@astryxdesign/core/Lightbox'
import { Tab, TabList } from '@astryxdesign/core/TabList'
import { useEffect, useMemo, useRef, useState } from 'react'

import type { Locale } from '@/utilities/locales'

import { productCopy } from './productCopy'

type GalleryImage = {
  preview?: string | null
  src: string
  srcSet?: string | null
  alt?: string
}

type ProductGalleryProps = {
  skuCode?: string
  locale: Locale
  productName: string
  images: GalleryImage[]
}

function ChevronLeft() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  )
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />
    </svg>
  )
}

function ShareIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" />
    </svg>
  )
}

function CompareIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3l1.7 4.6L18 9l-4.3 1.4L12 15l-1.7-4.6L6 9l4.3-1.4L12 3zM5 18h14" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5.5v13l10-6.5-10-6.5z" />
    </svg>
  )
}

export function ProductGallery({ skuCode, locale, productName, images }: ProductGalleryProps) {
  const copy = productCopy[locale]
  const [mediaTab, setMediaTab] = useState<'photos' | 'video'>('photos')
  const [activeIndex, setActiveIndex] = useState(0)
  const [favorite, setFavorite] = useState(false)
  const [compared, setCompared] = useState(false)
  const [shared, setShared] = useState('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const galleryImages = useMemo(
    () =>
      images.map((image, index) => ({
        src: image.src,
        srcSet: image.srcSet ?? null,
        preview: image.preview,
        alt: copy.gallery.imageAlt(productName, index),
      })),
    [copy.gallery, images, productName],
  )

  const lightboxMedia = useMemo(
    () =>
      galleryImages.map((image) => ({
        src: image.src,
        alt: image.alt,
      })),
    [galleryImages],
  )

  const lightbox = useLightbox({ media: lightboxMedia, hasZoom: true })

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const count = galleryImages.length
  const mainImage = galleryImages[Math.min(activeIndex, Math.max(count - 1, 0))]

  function showPrev() {
    if (!count) return
    setActiveIndex((index) => (index - 1 + count) % count)
  }

  function showNext() {
    if (!count) return
    setActiveIndex((index) => (index + 1) % count)
  }

  async function shareProduct() {
    const url = shareURL(location.href, skuCode)
    if (navigator.share) {
      try {
        await navigator.share({
          title: productName,
          text: [productName, skuCode].filter(Boolean).join(' · '),
          url,
        })
        return
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setShared(copy.gallery.linkCopied)
    } catch {
      setShared(feedback[locale].failed + ' ' + url)
    }
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setShared(''), 6000)
  }

  return (
    <div data-testid="product-gallery">
      {shared && (
        <output className="block select-all break-all rounded-lg bg-neutral-100 p-3 text-sm">
          {shared}
        </output>
      )}
      <TabList
        role="tablist"
        value={mediaTab}
        onChange={(value) => setMediaTab(value === 'video' ? 'video' : 'photos')}
        aria-label={productName}
        className="mb-3"
      >
        <Tab value="photos" label={copy.gallery.photos} panelId="pdp-gallery-photos" />
        <Tab value="video" label={copy.gallery.video} panelId="pdp-gallery-video" />
      </TabList>

      {mediaTab === 'photos' ? (
        <div id="pdp-gallery-photos" role="tabpanel" aria-label={copy.gallery.photos}>
          {count > 0 && mainImage ? (
            <div className="grid gap-3 md:grid-cols-[72px_minmax(0,1fr)]">
              <div className="order-2 flex gap-2 overflow-x-auto pb-1 md:order-1 md:flex-col md:overflow-visible md:pb-0">
                {galleryImages.map((image, index) => {
                  const active = index === activeIndex
                  return (
                    <button
                      key={`${image.src}-${index}`}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={copy.gallery.imageAlt(productName, index)}
                      aria-pressed={active}
                      data-testid={`gallery-thumb-${index}`}
                      className={
                        active
                          ? 'shrink-0 overflow-hidden rounded-xl border-2 border-neutral-900 bg-white'
                          : 'shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-white opacity-75 transition hover:opacity-100'
                      }
                    >
                      <img
                        src={image.src}
                        srcSet={image.srcSet || undefined}
                        sizes="96px"
                        loading="lazy"
                        decoding="async"
                        alt=""
                        aria-hidden="true"
                        className="h-16 w-16 object-cover md:h-[72px] md:w-[72px]"
                      />
                    </button>
                  )
                })}
              </div>

              <div className="relative order-1 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 md:order-2">
                <button
                  type="button"
                  onClick={() => lightbox.open(activeIndex)}
                  aria-label={copy.gallery.openLightbox}
                  data-testid="gallery-main-button"
                  className="block w-full cursor-zoom-in"
                >
                  <ProgressivePhoto
                    preview={mainImage.preview}
                    src={mainImage.src}
                    srcSet={mainImage.srcSet}
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    alt={mainImage.alt}
                    testId="gallery-main-image"
                    loading="eager"
                    fetchPriority="high"
                    className="aspect-square w-full object-cover md:aspect-[4/3]"
                  />
                </button>

                <div className="absolute right-3 top-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setFavorite((value) => !value)}
                    aria-label={favorite ? copy.gallery.favoriteRemove : copy.gallery.favoriteAdd}
                    aria-pressed={favorite}
                    data-testid="gallery-favorite"
                    className={
                      favorite
                        ? 'flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-red-600 shadow-sm'
                        : 'flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-sm hover:text-neutral-950'
                    }
                  >
                    <HeartIcon filled={favorite} />
                  </button>
                  <button
                    type="button"
                    onClick={shareProduct}
                    aria-label={copy.gallery.share}
                    data-testid="gallery-share"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-sm hover:text-neutral-950"
                  >
                    <ShareIcon />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={showPrev}
                  aria-label={copy.gallery.prev}
                  data-testid="gallery-prev"
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-800 shadow-sm hover:bg-white"
                >
                  <ChevronLeft />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label={copy.gallery.next}
                  data-testid="gallery-next"
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-800 shadow-sm hover:bg-white"
                >
                  <ChevronRight />
                </button>

                <span
                  data-testid="gallery-counter"
                  className="absolute bottom-3 left-3 rounded-full bg-neutral-900/75 px-2.5 py-1 text-xs font-medium text-white"
                >
                  {copy.gallery.counter(Math.min(activeIndex + 1, count), count)}
                </span>

                <button
                  type="button"
                  onClick={() => setCompared((value) => !value)}
                  aria-pressed={compared}
                  data-testid="gallery-compare"
                  className={
                    compared
                      ? 'absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-neutral-900 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm'
                      : 'absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-sm hover:border-neutral-900'
                  }
                >
                  <CompareIcon />
                  {compared ? copy.gallery.compared : copy.gallery.compare}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100 text-sm text-neutral-500">
              {productName}
            </div>
          )}
        </div>
      ) : (
        <div
          id="pdp-gallery-video"
          role="tabpanel"
          aria-label={copy.gallery.video}
          data-testid="gallery-video-panel"
        >
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-950 text-white">
            <div className="flex aspect-video items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#334155,transparent_55%),radial-gradient(circle_at_75%_75%,#1d4ed8,transparent_55%)]">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-neutral-900">
                <PlayIcon />
              </span>
            </div>
            <div className="flex flex-col items-start gap-3 bg-white p-5 text-neutral-900">
              <h3 className="text-lg font-semibold">{copy.gallery.videoTitle}</h3>
              <p className="text-sm text-neutral-600">{copy.gallery.videoBody}</p>
              <Button
                href={`/${locale}/rfq`}
                label={copy.gallery.videoCta}
                variant="secondary"
                size="sm"
              />
            </div>
          </div>
        </div>
      )}

      {lightbox.element}
    </div>
  )
}
