import { BuyerProvider } from '@/components/buyer/Settings'
import { CampaignBanner } from '@/components/buyer/CampaignBanner'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getSiteData } from '@/globals/siteData'
import { AppShell } from '@astryxdesign/core/AppShell'
import type { ReactNode } from 'react'

import { dirOf, type Locale } from '@/utilities/locales'

import { SiteFooter } from '@/components/footer/SiteFooter'

import { SiteTopNav } from './SiteTopNav'

type SiteShellProps = {
  locale: Locale
  pagePath: string
  children: ReactNode
}

export async function SiteShell({ locale, pagePath, children }: SiteShellProps) {
  const [{ navigation, footer }, tools] = await Promise.all([
    getSiteData(locale),
    getCachedGlobal('buyer-tools', 0, locale)(),
  ])
  return (
    <div lang={locale} dir={dirOf(locale)} className="flex min-h-screen flex-col bg-white">
      <AppShell
        variant="section"
        height="auto"
        contentPadding={0}
        topNav={<SiteTopNav data={navigation} locale={locale} pagePath={pagePath} />}
        mobileNav={{ breakpoint: 'md' }}
      >
        <BuyerProvider value={tools}>
          {tools.banner !== false && <CampaignBanner locale={locale} />}
          {children}
        </BuyerProvider>
      </AppShell>
      <SiteFooter data={footer} locale={locale} />
    </div>
  )
}
