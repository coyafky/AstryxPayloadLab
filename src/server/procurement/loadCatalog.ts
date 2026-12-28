import 'server-only'
import config from '@payload-config'
import { getPayload } from 'payload'
import type { Locale } from '@/utilities/locales'
import { projectCatalog } from './projectCatalog'

export async function loadCatalog(locale: Locale) {
  const payload = await getPayload({ config })
  const [categoryResult, productResult] = await Promise.all([
    payload.find({
      collection: 'product-categories',
      limit: 50,
      depth: 1,
      locale,
      sort: 'createdAt',
    }),
    payload.find({
      collection: 'products',
      limit: 200,
      depth: 2,
      locale,
      sort: 'createdAt',
    }),
  ])

  return projectCatalog(categoryResult.docs, productResult.docs)
}
