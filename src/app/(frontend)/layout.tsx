import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Consent } from '@/components/journey/Consent'
import { BasketProvider } from '@/components/basket/Basket'
import { FloatingToolbar } from '@/components/floating/FloatingToolbar'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode, headers } from 'next/headers'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'
import { dirOf, normalizeLocale } from '@/utilities/locales'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()
  const requestHeaders = await headers()
  const locale = normalizeLocale(requestHeaders.get('x-locale'))
  const dir = dirOf(locale)
  const [tools, settings] = await Promise.all([
    getCachedGlobal('floating-tools', 1, locale)(),
    getCachedGlobal('site-settings', 1, locale)(),
  ])
  const usesAstryxShell = requestHeaders.get('x-astryx-shell') === '1'

  return (
    <html
      className={cn(GeistSans.variable, GeistMono.variable)}
      lang={locale}
      dir={dir}
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <Providers locale={locale}>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />

          {!isEnabled && <Consent />}
          <BasketProvider>
          <FloatingToolbar
            locale={locale}
            config={tools}
            phone={settings.phone || ''}
            email={settings.email || ''}
          >
            {usesAstryxShell ? (
              children
            ) : (
              <>
                <Header />
                {children}
                <Footer />
              </>
            )}
          </FloatingToolbar>
          </BasketProvider>
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
    creator: '@payloadcms',
  },
}
