// One-time local import. Never replace a locale that already has editor content.
import { buildSiteNav } from '../src/components/nav/navData'
import { buildFooterData } from '../src/components/footer/footerData'
import { locales } from '../src/utilities/locales'

let token: string | undefined
async function api(path: string, body?: object) {
  const res = await fetch('http://127.0.0.1:3000/api/' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'JWT ' + token } : {}),
    },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw Error(path + ' ' + JSON.stringify(data.errors))
  return data
}

token = (
  await api('users/login', {
    email: process.env.PAYLOAD_EMAIL,
    password: process.env.PAYLOAD_PASSWORD,
  })
).token
for (const locale of locales) {
  const nav = buildSiteNav(locale)
  const footer = buildFooterData(locale)
  const path = (href: string) =>
    href.startsWith('/' + locale + '/') ? href.slice(locale.length + 1) : href
  const { email, phone, address, hours, ...contact } = footer.contact
  const { note, label, ...legal } = footer.legal
  const values = {
    'site-settings': {
      brand: nav.brand,
      tagline: nav.brandTagline,
      company: 'Meridian Trade',
      address,
      hours,
      ...(locale === 'en' ? { email, phone, brandHref: '/nav-lab', quoteHref: '/rfq' } : {}),
    },
    header: {
      navLabel: nav.navLabel,
      requestQuote: nav.requestQuote,
      languageLabel: nav.languageLabel,
      groups: nav.groups.map(({ id, label, items, featured }) => ({
        key: id,
        label,
        items: items.map((item) => ({ ...item, href: path(item.href) })),
        featured: { ...featured, linkHref: path(featured.linkHref) },
      })),
    },
    footer: {
      groupsLabel: footer.groupsLabel,
      groups: footer.groups.map(({ id, title, links }) => ({
        key: id,
        title,
        links: links.map((link) => ({ ...link, href: path(link.href) })),
      })),
      cta: { ...footer.cta, ...(locale === 'en' ? { secondaryHref: '/astryx-lab' } : {}) },
      description: footer.brand.description,
      standardsLabel: footer.brand.standardsLabel,
      ...(locale === 'en'
        ? { standards: ['ISO 9001', 'CE', 'RoHS'].map((label) => ({ label })) }
        : {}),
      contact,
      external: {
        ...footer.external,
        channels: footer.external.channels.map(({ id, label, description, href }) => ({
          platform: id,
          label,
          description,
          href,
        })),
      },
      legal: {
        note,
        label,
        links: Object.entries(legal).map(([key, label]) => ({
          label,
          href: key === 'sitemap' ? '/sitemap.xml' : '/legal#' + key,
        })),
      },
    },
  }
  for (const [slug, body] of Object.entries(values)) {
    const url = 'globals/' + slug + '?locale=' + locale + '&fallback-locale=none&depth=0'
    const current = await api(url)
    if (current.brand || current.navLabel || current.groupsLabel || current.groups?.length) continue
    const { result } = await api(url, body)
    console.log(locale, slug, result?.brand ?? result?.groups?.length)
  }
}
