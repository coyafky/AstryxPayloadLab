import { getPayload } from 'payload'

import { catalogCopy } from '../src/components/catalog/catalogCopy'
import config from '../src/payload.config'
import { locales, type Locale } from '../src/utilities/locales'

type MetaEntry = {
  title: string
  description: string
}

type PageMetaSeed = {
  route: string
  label: string
  path: string
  meta?: Record<Locale, MetaEntry>
}

const pick = (fn: (locale: Locale) => MetaEntry): Record<Locale, MetaEntry> =>
  Object.fromEntries(locales.map((locale) => [locale, fn(locale)])) as Record<Locale, MetaEntry>

const entries: PageMetaSeed[] = [
  {
    route: 'products',
    label: '产品中心 Products',
    path: '/[locale]/products',
    meta: pick((locale) => ({
      title: catalogCopy[locale].heading,
      description: catalogCopy[locale].intro,
    })),
  },
  {
    route: 'compare',
    label: '产品对比 Compare',
    path: '/[locale]/compare',
    meta: pick((locale) => ({
      title: catalogCopy[locale].comparePage.heading,
      description: catalogCopy[locale].comparePage.intro,
    })),
  },
  { route: 'search', label: '全站搜索 Search', path: '/[locale]/search' },
  { route: 'rfq', label: '询盘 RFQ', path: '/[locale]/rfq' },
  { route: 'legal', label: '法律 Legal', path: '/[locale]/legal' },
  { route: 'home-lab', label: 'B2B 首页实验 Home lab', path: '/[locale]/home-lab' },
  { route: 'nav-lab', label: '导航实验 Nav lab', path: '/[locale]/nav-lab' },
  { route: 'astryx-lab', label: '组件实验 Astryx lab', path: '/[locale]/astryx-lab' },
]

const payload = await getPayload({ config })

let created = 0
let updated = 0

for (const entry of entries) {
  const existing = await payload.find({
    collection: 'page-meta',
    where: { route: { equals: entry.route } },
    limit: 1,
    depth: 0,
    locale: 'en',
  })

  let doc = existing.docs[0]
  if (!doc) {
    doc = await payload.create({
      collection: 'page-meta',
      locale: 'en',
      data: {
        route: entry.route,
        label: entry.label,
        path: entry.path,
        ...(entry.meta ? { meta: { title: entry.meta.en.title, description: entry.meta.en.description } } : {}),
      },
    })
    created += 1
  }

  if (entry.meta) {
    for (const locale of locales) {
      await payload.update({
        collection: 'page-meta',
        id: doc.id,
        locale,
        data: {
          meta: {
            title: entry.meta[locale].title,
            description: entry.meta[locale].description,
          },
        },
      })
      updated += 1
    }
  }

  console.log(`${doc ? 'ok' : 'new'}  ${entry.route}  (id ${doc.id})`)
}

// The native Pages `home` document now owns the homepage meta; drop the old code-route record.
const legacy = await payload.find({
  collection: 'page-meta',
  where: { route: { equals: 'home' } },
  limit: 1,
  depth: 0,
})
if (legacy.docs[0]) {
  await payload.delete({ collection: 'page-meta', id: legacy.docs[0].id })
  console.log('removed legacy page-meta route: home')
}

console.log(`page-meta seeded: ${created} created, ${updated} localized meta updates`)
process.exit(0)
