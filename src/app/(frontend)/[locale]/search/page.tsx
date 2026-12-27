import config from '@payload-config'
import { getPayload } from 'payload'

import { SiteShell } from '@/components/nav/SiteShell'
import { SearchExperience } from '@/components/search/SearchExperience'
import { searchCopy } from '@/components/search/searchCopy'
import { normalizeLocale } from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'
import { splitTerms, type SearchableProduct } from '@/utilities/productSearch'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string }>
}

export async function generateMetadata({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const copy = searchCopy[locale]
  return buildPageMetadata({
    route: 'search',
    locale,
    fallbackTitle: `${copy.page.heading} · Meridian`,
    fallbackDescription: copy.page.intro,
    path: `/${locale}/search`,
  })
}

export default async function SearchPage({ params, searchParams }: Args) {
  const { locale: localeParam } = await params
  const { q } = await searchParams
  const locale = normalizeLocale(localeParam)
  const initialQuery = typeof q === 'string' ? q.trim().slice(0, 120) : ''

  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'products',
    limit: 200,
    depth: 1,
    locale,
    sort: 'createdAt',
  })

  const items: SearchableProduct[] = docs.map((product) => {
    const image = product.image && typeof product.image === 'object' ? product.image : null
    return {
      id: product.id,
      slug: product.slug ?? '',
      model: product.model ?? '',
      name: product.name,
      description: product.description ?? '',
      keywords: splitTerms(product.keywords),
      applications: splitTerms(product.applications),
      imageUrl: image?.url ?? null,
      imageAlt: image?.alt ?? product.name,
    }
  })

  return (
    <SiteShell locale={locale} pagePath={`/search${initialQuery ? `?q=${encodeURIComponent(initialQuery)}` : ''}`}>
      <SearchExperience locale={locale} items={items} initialQuery={initialQuery} />
    </SiteShell>
  )
}
