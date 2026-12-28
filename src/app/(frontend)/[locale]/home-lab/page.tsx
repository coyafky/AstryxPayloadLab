import { HomeCategories, HomeFeatured } from '@/components/home/lab/HomeCatalog'
import { HomeHero } from '@/components/home/lab/HomeHero'
import {
  HomeAdvantages,
  HomeApplications,
  HomeCertifications,
  HomeCta,
  HomeFaq,
  HomeProcess,
} from '@/components/home/lab/HomeTrust'
import { homeData } from '@/components/home/homeData'
import { SiteShell } from '@/components/nav/SiteShell'
import { loadHomeLab } from '@/server/home/loadHomeLab'
import { normalizeLocale } from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const copy = homeData[locale]
  return buildPageMetadata({
    route: 'home-lab',
    locale,
    fallbackTitle: `${copy.hero.title} · Meridian`,
    fallbackDescription: copy.hero.subtitle,
    path: `/${locale}/home-lab`,
  })
}

export default async function HomePage({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const copy = homeData[locale]
  const { categories, featuredProducts, heroProduct, heroImage } = await loadHomeLab(locale)

  return (
    <SiteShell locale={locale} pagePath="/home-lab">
      <HomeHero locale={locale} copy={copy} heroProduct={heroProduct} heroImage={heroImage} />
      <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 lg:py-16">
        <HomeCategories locale={locale} copy={copy} categories={categories} />
        <HomeFeatured locale={locale} copy={copy} products={featuredProducts} />
        <HomeAdvantages copy={copy} />
        <HomeProcess copy={copy} />
        <HomeApplications copy={copy} />
        <HomeCertifications copy={copy} />
        <HomeFaq copy={copy} />
        <HomeCta locale={locale} copy={copy} />
      </div>
    </SiteShell>
  )
}
