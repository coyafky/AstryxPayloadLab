import { loadCatalog } from '@/server/procurement/loadCatalog'
import { ProductCatalog } from '@/components/catalog/ProductCatalog'
import { catalogCopy } from '@/components/catalog/catalogCopy'
import { SiteShell } from '@/components/nav/SiteShell'
import { normalizeLocale } from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'
export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ category?: string }>
}

export async function generateMetadata({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const copy = catalogCopy[locale]
  return buildPageMetadata({
    route: 'products',
    locale,
    fallbackTitle: `${copy.heading} · Meridian`,
    fallbackDescription: copy.intro,
    path: `/${locale}/products`,
  })
}

export default async function ProductsPage({ params, searchParams }: Args) {
  const { locale: localeParam } = await params
  const { category: categoryParam } = await searchParams
  const locale = normalizeLocale(localeParam)
  const copy = catalogCopy[locale]

  const { categories, products } = await loadCatalog(locale)
  const initialCategory =
    typeof categoryParam === 'string' && categories.some((entry) => entry.slug === categoryParam)
      ? categoryParam
      : null

  return (
    <SiteShell
      locale={locale}
      pagePath={`/products${initialCategory ? `?category=${initialCategory}` : ''}`}
    >
      <ProductCatalog
        locale={locale}
        products={products}
        categories={categories}
        initialCategory={initialCategory}
      />
      <p className="sr-only">{copy.intro}</p>
    </SiteShell>
  )
}
