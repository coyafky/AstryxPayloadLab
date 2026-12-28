import { SiteShell } from '@/components/nav/SiteShell'
import { normalizeLocale } from '@/utilities/locales'
import { basketCopy } from '@/domain/procurement/basketCopy'
import { BasketView } from '@/components/basket/BasketView'

type Props = { params: Promise<{ locale: string }> }
export async function generateMetadata({ params }: Props) {
  const locale = normalizeLocale((await params).locale)
  return { title: basketCopy[locale].title, robots: { index: false, follow: false } }
}
export default async function BasketPage({ params }: Props) {
  const locale = normalizeLocale((await params).locale)
  return (
    <SiteShell locale={locale} pagePath="/rfq/basket">
      <BasketView locale={locale} />
    </SiteShell>
  )
}
