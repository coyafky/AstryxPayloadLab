import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import Link from 'next/link'

import type { Product } from '@/payload-types'
import type { Locale } from '@/utilities/locales'
import { formatPrice } from '@/utilities/productFormat'
import type { ImageSet } from '@/utilities/responsiveImage'
import { ResponsiveImage } from '@/components/Media/ResponsiveImage'
import type { HomeData } from '../homeData'
import { ArrowRight, ClockIcon } from './icons'

export function HomeHero({
  locale,
  copy,
  heroProduct,
  heroImage,
}: {
  locale: Locale
  copy: HomeData
  heroProduct: Product | undefined
  heroImage: ImageSet | null
}) {
  return (
    <>
      {/* 1. Hero: value proposition, dual CTA, trust badges, featured product visual */}
      <section data-testid="home-hero" className="border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 md:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-20">
          <div className="min-w-0">
            <p className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600">
              {copy.hero.eyebrow}
            </p>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-neutral-950 md:text-5xl">
              {copy.hero.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-600">
              {copy.hero.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                href={`/${locale}/rfq`}
                label={copy.hero.primaryCta}
                variant="primary"
                data-testid="home-hero-rfq"
              />
              <Button
                href={`/${locale}/products`}
                label={copy.hero.secondaryCta}
                variant="secondary"
                data-testid="home-hero-products"
              />
            </div>
            <div
              className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2"
              data-testid="home-trust-badges"
            >
              {copy.hero.badges.map((badge) => (
                <Badge key={badge} label={badge} />
              ))}
              <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500">
                <ClockIcon />
                {copy.hero.trustNote}
              </span>
            </div>
          </div>

          <div className="relative min-w-0">
            <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
              {heroImage ? (
                <ResponsiveImage
                  src={heroImage.src}
                  srcSet={heroImage.srcSet}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  alt={copy.hero.imageAlt}
                  className="aspect-[4/3] w-full object-cover"
                  loading="eager"
                  fetchPriority="high"
                  data-testid="home-hero-image"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full items-center justify-center bg-neutral-100 text-neutral-400">
                  {copy.hero.imageAlt}
                </div>
              )}
            </div>
            {heroProduct ? (
              <Link
                href={`/${locale}/products/${heroProduct.slug}`}
                data-testid="home-hero-featured-card"
                className="absolute bottom-4 start-4 end-4 rounded-2xl border border-neutral-200 bg-white/95 p-4 shadow-lg backdrop-blur transition hover:border-neutral-300 md:end-auto md:w-[330px]"
              >
                <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  {copy.hero.featuredLabel}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  {heroProduct.model ? <Badge variant="info" label={heroProduct.model} /> : null}
                  <span className="truncate text-sm font-semibold text-neutral-950">
                    {heroProduct.name}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-600">
                  {typeof heroProduct.priceMin === 'number' ? (
                    <span className="text-sm font-semibold text-neutral-950">
                      {copy.hero.fromLabel} {formatPrice(heroProduct.priceMin)}
                    </span>
                  ) : null}
                  {typeof heroProduct.moq === 'number' ? (
                    <span>{copy.hero.moqShort(heroProduct.moq)}</span>
                  ) : null}
                  {heroProduct.leadTime ? <span>{heroProduct.leadTime}</span> : null}
                </div>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4">
                  {copy.hero.featuredCta}
                  <ArrowRight />
                </span>
              </Link>
            ) : null}
          </div>
        </div>
      </section>
      {/* 2. Factory capability stats */}
      <section data-testid="home-stats" className="border-b border-neutral-200 bg-white">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4 md:px-6 lg:py-10">
          {copy.stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-semibold tracking-tight text-neutral-950 md:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-neutral-500 md:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
