import type { Payload, Where } from 'payload'
import { z } from 'zod'
import {
  campaignText,
  domain,
  idle,
  limit,
  safePath,
  type Journey,
} from '@/components/journey/model'

const at = z.number().int().positive()
const path = z.string().max(250).transform(safePath).refine(Boolean)
const tag = z.unknown().optional().transform(campaignText)
const schema = z.object({
  consent: z.literal(true),
  first: z.object({
    at,
    path,
    referrer: z.unknown().optional().transform(domain),
    source: tag,
    medium: tag,
    campaign: tag,
    term: tag,
    content: tag,
  }),
  events: z
    .array(
      z.object({
        at,
        path,
        kind: z.enum(['view', 'basket']),
        productId: z.number().int().positive().max(2147483647).optional(),
      }),
    )
    .min(1)
    .max(limit),
})
export async function attribution(payload: Payload, raw: unknown, now = Date.now()) {
  try {
    const parsed = schema.safeParse(raw)
    if (!parsed.success) return {}
    const { first, events } = parsed.data
    if (
      first.at < now - 86400000 ||
      events.at(-1)!.at < now - idle ||
      events.some((e, i) => e.at > now + 300000 || e.at < (events[i - 1]?.at ?? first.at))
    )
      return {}
    const slug = (path: string) => /^\/(?:en|zh|th|ar)\/products\/([^/]+)$/.exec(path)?.[1]
    const slugs = [...new Set(events.flatMap((e) => slug(e.path) || []))]
    const ids = events.flatMap((e) => (e.kind === 'basket' && e.productId ? [e.productId] : []))
    const or: Where[] = []
    if (slugs.length) or.push({ slug: { in: slugs } })
    if (ids.length) or.push({ id: { in: ids } })
    const docs = or.length
      ? (
          await payload.find({
            collection: 'products',
            overrideAccess: false,
            locale: 'en',
            depth: 0,
            limit: limit * 2,
            where: { or },
            select: { slug: true, name: true, model: true },
          })
        ).docs
      : []
    const journey: Journey = { first, events: [] }
    for (const { at, path, kind, productId } of events) {
      const item =
        kind === 'basket'
          ? docs.find((d) => d.id === productId)
          : slug(path)
            ? docs.find((d) => d.slug === slug(path))
            : undefined
      if (!item && kind === 'basket') continue
      journey.events.push({
        at,
        path,
        kind,
        ...(item ? { productId: item.id, model: item.model || undefined, name: item.name } : {}),
      })
    }
    return {
      trafficSource: first.source || first.referrer || 'Direct / Unknown',
      campaign: first.campaign,
      journey,
    }
  } catch {
    // Optional visit data must never prevent a valid quote request.
    return {}
  }
}
