import React from 'react'

import { AstryxProviders } from './AstryxProviders'
import type { Locale } from '@/utilities/locales'
import { HeaderThemeProvider } from './HeaderTheme'
import { ThemeProvider } from './Theme'

export const Providers: React.FC<{
  children: React.ReactNode
  locale?: Locale
}> = ({ children, locale = 'en' }) => {
  return (
    <ThemeProvider>
      <HeaderThemeProvider>
        <AstryxProviders locale={locale}>{children}</AstryxProviders>
      </HeaderThemeProvider>
    </ThemeProvider>
  )
}
