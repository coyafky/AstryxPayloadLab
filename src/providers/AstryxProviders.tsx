'use client'

import Link from 'next/link'
import React from 'react'

import { InternationalizationProvider } from '@astryxdesign/core/i18n'
import arSA from '@astryxdesign/core/locales/ar-SA.generated.js'
import zhCN from '@astryxdesign/core/locales/zh-CN.generated.js'
import { LinkProvider } from '@astryxdesign/core/Link'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'

import { astryxLocales, dirOf, type Locale } from '@/utilities/locales'

const astryxMessages: Record<string, Record<string, string>> = {
  'zh-CN': zhCN,
  'ar-SA': arSA,
}

const astryxOverrides = {
  'th-TH': {
    '@astryx.carousel.label': 'แถบเลื่อนวน',
    '@astryx.carousel.scrollLeft': 'เลื่อนไปทางซ้าย',
    '@astryx.carousel.scrollRight': 'เลื่อนไปทางขวา',
    '@astryx.carousel.slideLabel': 'สไลด์ที่ {current, number} จาก {total, number}',
  },
}

// The Payload website template reserves `data-theme` on <html> for its own
// light/dark styles and hides `html` until that attribute is set. Astryx's
// default `system` mode removes that attribute during root sync, so use an
// explicit light mode here. The outer Payload ThemeProvider still owns the
// final `data-theme` value for the template.
export const AstryxProviders: React.FC<{
  children: React.ReactNode
  locale?: Locale
}> = ({ children, locale = 'en' }) => {
  return (
    <Theme mode="light" theme={neutralTheme}>
      <InternationalizationProvider
        locale={astryxLocales[locale]}
        dir={dirOf(locale)}
        messages={astryxMessages}
        overrides={astryxOverrides}
      >
        <LinkProvider component={Link}>{children}</LinkProvider>
      </InternationalizationProvider>
    </Theme>
  )
}
