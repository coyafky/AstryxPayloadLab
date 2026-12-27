import { cache } from 'react'
import { getCachedGlobal } from '@/utilities/getGlobals'
import type { Locale } from '@/utilities/locales'

import { siteHref } from '@/utilities/siteHref'

export const getNavigation = cache(async (locale: Locale) => {
  const [header, settings] = await Promise.all([
    getCachedGlobal('header', 0, locale)(),
    getCachedGlobal('site-settings', 1, locale)(),
  ])
  const navigation = {
    brand: settings.brand || 'Meridian',
    brandTagline: settings.tagline || '',
    brandHref: siteHref(settings.brandHref || '/', locale),
    logo: typeof settings.logo === 'object' ? settings.logo?.url : null,
    quoteHref: siteHref(settings.quoteHref || '/rfq', locale),
    requestQuote: header.requestQuote || 'RFQ',
    navLabel: header.navLabel || 'Navigation',
    languageLabel: header.languageLabel || 'Language',
    groups: (header.groups ?? []).map((group, i) => ({
      id: group.key || group.id || String(i),
      label: group.label,
      items: group.items.map((item) => ({
        ...item,
        icon: item.icon || ('factory' as const),
        description: item.description || '',
        href: siteHref(item.href, locale),
      })),
      featured: group.featured?.title
        ? {
            title: group.featured.title,
            description: group.featured.description || '',
            linkLabel: group.featured.linkLabel || '',
            linkHref: siteHref(group.featured.linkHref || '', locale),
          }
        : null,
    })),
  }
  return { navigation, settings }
})

export type Navigation = Awaited<ReturnType<typeof getNavigation>>['navigation']

export async function getSiteData(locale: Locale) {
  const [{ navigation, settings }, footer] = await Promise.all([
    getNavigation(locale),
    getCachedGlobal('footer', 0, locale)(),
  ])
  const resolve = (link: { label: string; href: string }) => ({
    ...link,
    href: siteHref(link.href, locale),
  })
  return {
    navigation,
    footer: {
      cta: {
        ...footer.cta,
        primary: footer.cta?.primary || navigation.requestQuote,
        secondary: footer.cta?.secondary || '',
        secondaryHref: siteHref(footer.cta?.secondaryHref || '/products', locale),
      },
      brand: {
        name: navigation.brand,
        href: navigation.brandHref,
        logo: navigation.logo,
        tagline: navigation.brandTagline,
        description: footer.description,
        standardsLabel: footer.standardsLabel,
        standards: footer.standards ?? [],
      },
      company: settings.company || navigation.brand,
      quoteHref: navigation.quoteHref,
      contact: {
        title: footer.contact?.title,
        emailLabel: footer.contact?.emailLabel || 'Email',
        phoneLabel: footer.contact?.phoneLabel || 'Phone',
        addressLabel: footer.contact?.addressLabel || 'Address',
        hoursLabel: footer.contact?.hoursLabel || 'Hours',
        email: settings.email || '',
        phone: settings.phone || '',
        address: settings.address,
        hours: settings.hours,
      },
      groupsLabel: footer.groupsLabel || 'Navigation',
      groups: (footer.groups ?? []).map((g, i) => ({
        id: g.key || g.id || String(i),
        title: g.title,
        links: (g.links ?? []).map(resolve),
      })),
      external: {
        ...footer.external,
        channels: (footer.external?.channels ?? []).map((c) => ({
          ...c,
          id: c.platform,
          icon: '/social/' + c.platform + '.svg',
          href: siteHref(c.href, locale),
          description: c.description || '',
        })),
      },
      legal: {
        ...footer.legal,
        label: footer.legal?.label || 'Legal',
        links: (footer.legal?.links ?? []).map(resolve),
      },
    },
  }
}
export type SiteFooterData = Awaited<ReturnType<typeof getSiteData>>['footer']
