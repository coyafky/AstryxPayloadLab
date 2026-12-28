import { Button } from '@astryxdesign/core/Button'
import Link from 'next/link'

import type { Media, Product } from '@/payload-types'
import type { Locale } from '@/utilities/locales'
import { formatPrice } from '@/utilities/productFormat'
import { mediaImageSet } from '@/utilities/responsiveImage'
import { ResponsiveImage } from '@/components/Media/ResponsiveImage'
import type { ProductCopy } from './productCopy'

export function RelatedProducts({
  locale,
  copy,
  products,
}: {
  locale: Locale
  copy: ProductCopy
  products: Product[]
}) {
  if (products.length === 0) return null
  return (
    <section className="mt-10" data-testid="related-products">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="text-xl font-semibold text-neutral-950">{copy.sections.relatedTitle}</h2>
        <Link
          href={`/${locale}/search`}
          className="text-sm font-medium text-neutral-600 underline decoration-neutral-300 underline-offset-4 hover:text-neutral-950"
        >
          {copy.products}
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((related) => {
          const relatedImage = mediaImageSet(
            related.image && typeof related.image === 'object' ? (related.image as Media) : null,
            related.name,
          )
          const relatedSlug = related.slug || encodeURIComponent(String(related.id))
          const hasRange =
            typeof related.priceMin === 'number' && typeof related.priceMax === 'number'
          return (
            <article
              key={related.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white"
              data-testid={`related-product-${related.model ?? related.id}`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                {relatedImage ? (
                  <ResponsiveImage
                    src={relatedImage.src}
                    srcSet={relatedImage.srcSet}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    alt={relatedImage.alt || related.name}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                {related.model ? (
                  <span className="text-xs font-medium text-neutral-500">{related.model}</span>
                ) : null}
                <h3 className="text-sm font-semibold leading-snug text-neutral-950">
                  {related.name}
                </h3>
                {hasRange ? (
                  <p className="text-sm font-medium text-neutral-800">
                    {formatPrice(related.priceMin as number)} –{' '}
                    {formatPrice(related.priceMax as number)}
                  </p>
                ) : null}
                <div className="mt-auto pt-2">
                  <Button
                    href={`/${locale}/products/${relatedSlug}`}
                    label={copy.sections.relatedCta}
                    variant="secondary"
                    size="sm"
                  />
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
