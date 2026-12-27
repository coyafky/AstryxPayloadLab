import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'
import type { Page } from '../../../payload-types'
import { locales } from '@/utilities/locales'
import { pagePath } from '@/utilities/pagePath'

function invalidatePage(slug: string) {
  // Hero and layout are shared across locales.
  for (const locale of locales) revalidatePath(pagePath(slug, locale))
  revalidateTag('pages-sitemap', 'max')
}

export const revalidatePage: CollectionAfterChangeHook<Page> = ({ doc, previousDoc, context }) => {
  if (context.disableRevalidate) return doc
  if (doc._status === 'published') invalidatePage(doc.slug)
  if (
    previousDoc?._status === 'published' &&
    (doc._status !== 'published' || previousDoc.slug !== doc.slug)
  ) {
    invalidatePage(previousDoc.slug)
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Page> = ({ doc, context }) => {
  if (!context.disableRevalidate && doc.slug) invalidatePage(doc.slug)
  return doc
}
