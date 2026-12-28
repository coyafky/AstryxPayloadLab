import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import { normalizeLocale } from '@/utilities/locales'
import { scoreProduct, splitTerms, type SearchableProduct } from '@/utilities/productSearch'
import { mediaImageSet } from '@/utilities/responsiveImage'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const locale = normalizeLocale(url.searchParams.get('locale'))
    const query = (url.searchParams.get('q') ?? '').trim().slice(0, 120)
    const parsedLimit = Number(url.searchParams.get('limit') ?? 8)
    const limit = Number.isFinite(parsedLimit) ? Math.min(20, Math.max(1, Math.floor(parsedLimit))) : 8

    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'products',
      limit: 200,
      depth: 1,
      locale,
      sort: 'createdAt',
    })

    const products: SearchableProduct[] = docs.map((product) => {
      const image = product.image && typeof product.image === 'object' ? product.image : null
      const imageSet = mediaImageSet(image, product.name)
      return {
        id: product.id,
        slug: product.slug ?? '',
        model: product.model ?? '',
        name: product.name,
        description: product.description ?? '',
        keywords: splitTerms(product.keywords),
        applications: splitTerms(product.applications),
        imageUrl: imageSet?.src ?? null,
        imageSrcSet: imageSet?.srcSet ?? null,
        imageAlt: imageSet?.alt ?? product.name,
      }
    })

    const ranked = query
      ? products
          .map((product) => ({ product, score: scoreProduct(product, query) }))
          .filter((entry) => entry.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, limit)
          .map((entry) => entry.product)
      : products.slice(0, limit)

    return NextResponse.json({
      ok: true,
      locale,
      query,
      total: ranked.length,
      items: ranked.map((product) => ({
        id: `product:${product.id}`,
        productId: product.id,
        slug: product.slug ?? '',
        model: product.model,
        name: product.name,
        description: product.description,
        keywords: product.keywords,
        applications: product.applications,
        href: product.slug
          ? `/${locale}/products/${product.slug}`
          : `/${locale}/search?q=${encodeURIComponent(product.model || product.name)}`,
      })),
    })
  } catch (error) {
    console.error('[api/search] failed', error)
    return NextResponse.json({ ok: false, error: 'server_error', items: [] }, { status: 500 })
  }
}
