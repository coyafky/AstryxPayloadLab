import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getServerSideURL } from '@/utilities/getURL'
import { locales } from '@/utilities/locales'
import { pagePath } from '@/utilities/pagePath'
import { codeRoutes } from '@/utilities/seoRoutes'

// Include public catalog pages; search, comparison, RFQ and lab routes are intentionally omitted.
export async function GET() {
  const payload = await getPayload({ config })
  const site = getServerSideURL()
  const [pages, products] = await Promise.all([
    payload.find({
      collection: 'pages',
      overrideAccess: false,
      draft: false,
      depth: 0,
      pagination: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    }),
    payload.find({
      collection: 'products',
      overrideAccess: false,
      depth: 0,
      pagination: false,
      select: { slug: true, updatedAt: true },
    }),
  ])
  const entries = new Map<string, string | undefined>()
  entries.set('/posts', undefined)
  for (const locale of locales) {
    for (const key of ['products', 'legal']) entries.set(pagePath(key, locale), undefined)
    for (const page of pages.docs)
      if (page.slug && !codeRoutes.includes(page.slug))
        entries.set(pagePath(page.slug, locale), page.updatedAt)
    for (const product of products.docs)
      if (product.slug)
        entries.set(
          '/' + locale + '/products/' + encodeURIComponent(product.slug),
          product.updatedAt,
        )
  }
  return getServerSideSitemap(
    [...entries].map(([path, lastmod]) => ({ loc: new URL(path, site).href, lastmod })),
  )
}
