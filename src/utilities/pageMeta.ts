import config from '@payload-config'
import { alternates } from './seoRoutes'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import type { Media, PageMeta as PageMetaDoc } from '@/payload-types'
import type { Locale } from './locales'
import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

type MetaImage = (number | null) | Media | undefined

function resolveImageUrl(image?: MetaImage): string | undefined {
  if (!image || typeof image !== 'object' || !image.url) return undefined
  const serverUrl = getServerSideURL()
  const ogUrl = image.sizes?.og?.url
  return serverUrl + (ogUrl || image.url)
}

export async function findPageMeta(route: string, locale: Locale): Promise<PageMetaDoc | null> {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'page-meta',
    where: { route: { equals: route } },
    limit: 1,
    depth: 1,
    locale,
  })
  return result.docs[0] ?? null
}

/**
 * Metadata for a code-defined route: reads the shared `page-meta` collection in
 * Payload (editable in Admin) and falls back to the code defaults when the
 * record or a field is missing.
 */
export async function buildPageMetadata(args: {
  route: string
  locale: Locale
  fallbackTitle: string
  fallbackDescription: string
  path?: string
}): Promise<Metadata> {
  const { route, locale, fallbackTitle, fallbackDescription, path } = args
  let doc: PageMetaDoc | null = null
  try {
    doc = await findPageMeta(route, locale)
  } catch {
    doc = null
  }

  const meta = doc?.meta
  const metaTitle = meta?.title?.trim()
  const title = metaTitle ? `${metaTitle} · Meridian` : fallbackTitle
  const description = meta?.description?.trim() || fallbackDescription
  const image = resolveImageUrl(meta?.image)

  return {
    alternates: path ? alternates(path) : undefined,
    title,
    description,
    openGraph: mergeOpenGraph({
      title,
      description,
      ...(image ? { images: [{ url: image }] } : {}),
      url: path,
    }),
  }
}
