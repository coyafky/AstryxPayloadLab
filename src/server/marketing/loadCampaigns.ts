import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { Locale } from '@/utilities/locales'

/** Enabled campaigns in priority order; matching against a request stays in the domain. */
export async function loadEnabledCampaigns(locale: Locale) {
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
  return docs
}
