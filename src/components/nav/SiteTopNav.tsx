'use client'
import { useSmartHeader } from '../mobile/useSmartHeader'

import { Button } from '@astryxdesign/core/Button'
import { DropdownMenu, DropdownMenuItem } from '@astryxdesign/core/DropdownMenu'
import {
  TopNav,
  TopNavHeading,
  TopNavMegaMenu,
  TopNavMegaMenuItem,
  TopNavMegaMenuFeaturedCard,
} from '@astryxdesign/core/TopNav'

import { BrandMark } from '@/components/BrandMark'
import { BasketLink } from '@/components/basket/Basket'
import { GlobalSearchCommand } from '@/components/search/GlobalSearchCommand'
import { LocaleFlag } from '@/components/LocaleFlag'
import { localeLabels, locales, type Locale } from '@/utilities/locales'

import { NavIcon } from './NavIcon'
import type { Navigation } from '@/globals/siteData'

const localeShort: Record<Locale, string> = {
  en: 'EN',
  zh: '中文',
  th: 'ไทย',
  ar: 'العربية',
}

type SiteTopNavProps = {
  locale: Locale
  data: Navigation
  /** Path (and optional query) to preserve when switching language. */
  pagePath: string
}

export function SiteTopNav({ locale, pagePath, data }: SiteTopNavProps) {
  useSmartHeader(pagePath)
  const path = pagePath.startsWith('/') ? pagePath : `/${pagePath}`

  return (
    <TopNav
      label={data.navLabel}
      data-testid="site-topnav"
      heading={
        <TopNavHeading
          logo={<BrandMark logo={data.logo} />}
          heading={data.brand}
          subheading={data.brandTagline}
          headingHref={data.brandHref}
        />
      }
      startContent={
        <>
          {data.groups.map((group) => (
            <TopNavMegaMenu
              key={group.id}
              label={group.label}
              data-testid={`mega-trigger-${group.id}`}
              items={
                <>
                  {group.items.map((item) => (
                    <TopNavMegaMenuItem
                      key={item.id ?? item.title}
                      title={item.title}
                      description={item.description}
                      icon={<NavIcon name={item.icon} />}
                      href={item.href}
                    />
                  ))}
                </>
              }
              featured={
                group.featured && (
                  <TopNavMegaMenuFeaturedCard
                    title={group.featured.title}
                    description={group.featured.description}
                    linkLabel={group.featured.linkLabel}
                    linkHref={group.featured.linkHref}
                  />
                )
              }
            />
          ))}
        </>
      }
      endContent={
        <div className="flex items-center gap-2">
          <BasketLink locale={locale} />
          <GlobalSearchCommand locale={locale} />
          <div data-testid="language-menu">
            <DropdownMenu
              button={{
                label: localeShort[locale],
                icon: <LocaleFlag locale={locale} />,
                variant: 'secondary',
                size: 'sm',
                'aria-label': data.languageLabel,
              }}
              menuWidth={190}
            >
              {locales.map((target) => {
                const href = `/${target}${path}`
                return (
                  <DropdownMenuItem
                    key={target}
                    label={localeLabels[target]}
                    icon={<LocaleFlag locale={target} />}
                    endContent={
                      target === locale ? (
                        <span aria-hidden="true" className="text-sm font-semibold">
                          ✓
                        </span>
                      ) : undefined
                    }
                    aria-current={target === locale ? 'true' : undefined}
                    href={href}
                    onClick={(event) => {
                      if (
                        event.metaKey ||
                        event.ctrlKey ||
                        event.shiftKey ||
                        event.altKey ||
                        event.button !== 0
                      ) {
                        return
                      }
                      // Locale switching needs a full document load so the
                      // root layout and providers pick up the new locale.
                      event.preventDefault()
                      window.location.assign(href)
                    }}
                  />
                )
              })}
            </DropdownMenu>
          </div>
          <span className="hidden md:inline-flex">
            <Button
              href={data.quoteHref}
              label={data.requestQuote}
              variant="primary"
              size="sm"
              data-testid="nav-rfq-cta"
            />
          </span>
        </div>
      }
    />
  )
}
