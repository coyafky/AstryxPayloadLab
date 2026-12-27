import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { PageTemplate } from '@/components/pages/templates'
import { pagePath } from '@/utilities/pagePath'
import { generateMeta } from '@/utilities/generateMeta'
import { SiteShell } from '@/components/nav/SiteShell'
import { Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { Breadcrumbs, BreadcrumbItem } from '@astryxdesign/core/Breadcrumbs'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { defaultLocale, locales, normalizeLocale, type Locale } from '@/utilities/locales'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const pages = await payload.find({
    collection: 'pages',
    draft: false,
    locale: defaultLocale,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const slugs = (pages.docs ?? [])
    .filter((doc) => doc.slug !== 'home')
    .map(({ slug }) => ({ slug }))

  return locales.flatMap((locale) => slugs.map(({ slug }) => ({ locale, slug })))
}

type Args = {
  params: Promise<{
    locale?: string
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale: localeParam, slug = 'home' } = await paramsPromise
  const locale = normalizeLocale(localeParam)
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/' + decodedSlug
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({
    slug: decodedSlug,
    locale,
  })

  // Remove this code once your website is seeded
  if (!page && slug === 'home') {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  return (
    <SiteShell locale={locale} pagePath={slug === 'home' ? '/' : url}>
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <Layout contentWidth={960}>
        <LayoutContent role="main" padding={6} isScrollable={false}>
          <VStack as="article" gap={10} className="pb-12">
            {slug !== 'home' && (
              <Breadcrumbs variant="supporting">
                <BreadcrumbItem href={pagePath('home', locale)}>
                  {{ en: 'Home', zh: '首页', ar: 'الرئيسية', th: 'หน้าแรก' }[locale]}
                </BreadcrumbItem>
                <BreadcrumbItem isCurrent>{page.title}</BreadcrumbItem>
              </Breadcrumbs>
            )}
            <PageTemplate page={page} locale={locale} />
          </VStack>
        </LayoutContent>
      </Layout>
    </SiteShell>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: localeParam, slug = 'home' } = await paramsPromise
  const locale = normalizeLocale(localeParam)
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
    locale,
  })

  return generateMeta({ doc: page, path: pagePath(decodedSlug, locale) })
}

const queryPageBySlug = cache(async ({ slug, locale }: { slug: string; locale: Locale }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    locale,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
