import { z } from 'zod'
import { getPayload } from 'payload'
import config from '@payload-config'
import { locales } from '@/utilities/locales'
import { campaignText, safePath } from '@/components/journey/model'
import { copy } from '@/components/buyer/model'
import { renderCatalog } from './render'

export const runtime = 'nodejs'
const schema = z.object({
  locale: z.enum(locales),
  email: z.string().trim().max(254).pipe(z.email()),
  company: z.string().trim().max(150).optional(),
  website: z.literal('').optional(),
  source: z.string().optional(),
  campaign: z.string().optional(),
  path: z.string().optional(),
})
let rendering = false
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'invalid' }, { status: 400 })
  const { email, locale, company, path, source, campaign } = parsed.data
  if (rendering) return Response.json({ error: 'busy' }, { status: 429 })
  rendering = true
  try {
    const payload = await getPayload({ config })
    const tools = await payload.findGlobal({
      slug: 'buyer-tools',
      locale,
      depth: 0,
      overrideAccess: false,
    })
    if (tools.download === false) return new Response(null, { status: 404 })
    const ids = (tools.catalogProducts || []).map((p) => (typeof p === 'number' ? p : p.id))
    const { docs } = await payload.find({
      collection: 'products',
      where: ids.length ? { id: { in: ids } } : { category: { exists: true } },
      sort: 'model',
      locale,
      depth: 1,
      limit: 100,
      overrideAccess: false,
    })
    const products = docs.filter((p) => !p.skus?.length || p.skus.some((s) => s.available))
    if (!products.length) return new Response(null, { status: 404 })
    if (ids.length) products.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
    const site = await payload.findGlobal({
      slug: 'site-settings',
      locale,
      depth: 0,
      overrideAccess: false,
    })
    const bytes = await renderCatalog(
      products,
      locale,
      tools.downloadLabel || copy[locale].download,
      site.brand || 'Meridian',
      site.email || '',
    )
    await payload.create({
      collection: 'catalog-leads',
      data: {
        email: email.toLowerCase(),
        company,
        locale,
        path: safePath(path),
        source: campaignText(source),
        campaign: campaignText(campaign),
        models: products.map((p) => p.model || p.name).join(', '),
      },
    })
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="catalog-' + locale + '.pdf"',
        'Cache-Control': 'private, no-store',
      },
    })
  } catch (e) {
    console.error('[catalog-download]', e instanceof Error ? e.name : 'Error')
    return Response.json({ error: 'unavailable' }, { status: 503 })
  } finally {
    rendering = false
  }
}
