import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import Link from 'next/link'

import { NavIcon } from '@/components/nav/NavIcon'
import { SiteShell } from '@/components/nav/SiteShell'
import { getNavigation } from '@/globals/siteData'
import { getNavLabCopy } from '@/components/nav/navData'
import { normalizeLocale } from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'

type Args = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const copy = getNavLabCopy(locale)
  return buildPageMetadata({
    route: 'nav-lab',
    locale,
    fallbackTitle: `${copy.heading} · Meridian`,
    fallbackDescription: copy.intro,
    path: `/${locale}/nav-lab`,
  })
}

export default async function NavLabPage({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const { navigation: nav } = await getNavigation(locale)
  const copy = getNavLabCopy(locale)

  return (
    <SiteShell locale={locale} pagePath="/nav-lab">
      <div className="container py-10 md:py-16">
        <header className="mb-10 max-w-3xl">
          <p className="mb-2 text-sm font-medium uppercase tracking-wide">{copy.eyebrow}</p>
          <h1 className="text-3xl font-semibold md:text-4xl">{copy.heading}</h1>
          <p className="mt-4 text-base opacity-75">{copy.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={`/${locale}/astryx-lab`} label={copy.openLab} variant="primary" />
            <Button href={`/${locale}/rfq`} label={copy.startRfq} variant="secondary" />
          </div>
        </header>

        <div className="mb-12 grid gap-4 md:grid-cols-2">
          <Card elevation="low" padding={4} variant="muted">
            <p className="text-sm opacity-80">{copy.desktopHint}</p>
          </Card>
          <Card elevation="low" padding={4} variant="muted">
            <p className="text-sm opacity-80">{copy.mobileHint}</p>
          </Card>
        </div>

        <div className="flex flex-col gap-12">
          {nav.groups.map((group) => (
            <section key={group.id} id={group.id} aria-labelledby={`section-${group.id}`} className="scroll-mt-24">
              <div className="mb-4">
                <p className="text-xs font-medium uppercase tracking-wide opacity-60">
                  {copy.groupEyebrows[group.id as keyof typeof copy.groupEyebrows] ?? group.label}
                </p>
                <h2 id={`section-${group.id}`} className="mt-1 text-2xl font-semibold">
                  {group.label}
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {group.items.map((item) => (
                  <Card key={item.title} elevation="low" padding={4}>
                    <div className="flex h-full flex-col gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100">
                        <NavIcon name={item.icon} />
                      </span>
                      <div>
                        <h3 className="font-semibold">{item.title}</h3>
                        <p className="mt-1 text-sm opacity-70">{item.description}</p>
                      </div>
                      <div className="mt-auto pt-1 text-sm">
                        <Link
                          href={item.href}
                          className="underline underline-offset-4 opacity-75 hover:opacity-100"
                        >
                          {item.href.startsWith('#') ? `${group.label} ↓` : group.featured?.linkLabel || item.title}
                        </Link>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </SiteShell>
  )
}
