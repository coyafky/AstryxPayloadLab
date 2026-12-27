import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { Button } from '@astryxdesign/core/Button'
import { siteHref } from '@/utilities/siteHref'
import type { Locale } from '@/utilities/locales'
import { matches } from './model'

export async function CampaignBanner({ locale }: { locale: Locale }) {
  const h = await headers()
  const params = new URLSearchParams(h.get('x-buyer-utm') || '')
  if (!params.get('utm_source')) return null
  const path = h.get('x-buyer-path') || '/'
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'campaigns',
    where: { enabled: { equals: true } },
    pagination: false,
    depth: 1,
    locale,
    sort: ['-priority', '-updatedAt'],
    populate: { products: { name: true, model: true, slug: true } },
  })
  const now = Date.now()
  const c = docs.find((row) => matches(row, locale, path, params, now))
  if (!c) return null
  return (
    <aside className="bg-neutral-900 text-white" data-testid="campaign-banner">
      <section className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <section className="grid gap-1">
          <h2 className="text-xl font-semibold">{c.headline}</h2>
          {c.body && <p className="text-sm text-neutral-200">{c.body}</p>}
          {c.recommended?.length ? (
            <nav className="mt-1 flex flex-wrap gap-4">
              {c.recommended.map((p) =>
                typeof p === 'object' && p.slug ? (
                  <a
                    className="text-sm underline underline-offset-4"
                    key={p.id}
                    href={siteHref('/products/' + encodeURIComponent(p.slug), locale)}
                  >
                    {p.model || p.name}
                  </a>
                ) : null,
              )}
            </nav>
          ) : null}
        </section>
        {c.cta && c.href && (
          <Button variant="secondary" label={c.cta} href={siteHref(c.href, locale)} />
        )}
      </section>
    </aside>
  )
}
