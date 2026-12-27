import { collectionLabels } from '@/utilities/adminLabels'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { Page, Post } from '@/payload-types'
import { pagePath } from '@/utilities/pagePath'
import { getServerSideURL } from '@/utilities/getURL'

const mcpPluginConfig = mcpPlugin({
  // Native Payload collections exposed to MCP clients (find/create/update/delete).
  collections: {
    pages: {
      description: 'CMS pages with native hero, layout blocks and SEO meta.',
      enabled: { find: true, create: true, update: true, delete: false },
    },
    posts: {
      description: 'News and article posts.',
      enabled: { find: true, create: true, update: true, delete: false },
    },
    products: {
      description: 'Products with pricing, MOQ, variants, specs and category attribute values.',
      enabled: { find: true, create: true, update: true, delete: false },
    },
    'product-categories': {
      description: 'Category attribute templates that drive product fields and PDP specs.',
      enabled: { find: true, create: true, update: true, delete: false },
    },
    media: {
      description: 'Media library items (images).',
      enabled: { find: true, create: true, update: true, delete: false },
    },
    categories: {
      description: 'Post categories.',
      enabled: { find: true, create: true, update: true, delete: false },
    },
    'page-meta': {
      description:
        'Per-route SEO metadata for code-defined routes (localized title, description, OG image).',
      enabled: { find: true, create: true, update: true, delete: false },
    },
    inquiries: {
      description: 'RFQ inquiries submitted by buyers.',
      enabled: { find: true, update: true },
    },
  },
  globals: {
    'floating-tools': {
      description: 'Floating contact toolbar, display rules and ordered tool blocks.',
      enabled: { find: true, update: true },
    },
    header: {
      description: 'Site header navigation configuration.',
      enabled: { find: true, update: true },
    },
    footer: {
      description: 'Site footer navigation configuration.',
      enabled: { find: true, update: true },
    },
  },
  // The generated API key collection is hidden from Admin by default; allow logged-in
  // admins to list, create and manage the MCP API keys from the admin panel.
  overrideApiKeyCollection: (collection) => ({
    ...collection,
    labels: collectionLabels(
      'API 密钥',
      'API key',
      'คีย์ API',
      'مفتاح API',
      'API keys',
      'مفاتيح API',
    ),
    access: {
      ...collection.access,
      create: ({ req: { user } }) => Boolean(user),
      read: ({ req: { user } }) => Boolean(user),
      update: ({ req: { user } }) => Boolean(user),
      delete: ({ req: { user } }) => Boolean(user),
    },
  }),
  mcp: {
    serverOptions: {
      serverInfo: { name: 'Meridian Payload MCP', version: '1.0.0' },
      instructions:
        'Use these tools to read and write Payload content (pages, posts, products, product categories, media, page meta, inquiries, header, footer, floating tools) using Payload native collections, blocks and localized fields.',
    },
  },
})

const generateTitle: GenerateTitle<Post | Page> = ({ doc }) => {
  return doc?.title ? `${doc.title} | Meridian` : 'Meridian'
}

const generateURL: GenerateURL<Post | Page> = ({
  doc,
  locale,
  req,
  collectionConfig,
  collectionSlug,
}) => {
  const url = getServerSideURL()

  if (!doc?.slug) return url
  if ((collectionConfig?.slug ?? collectionSlug) === 'posts') {
    return url + '/posts/' + encodeURIComponent(doc.slug)
  }
  return url + pagePath(doc.slug, locale ?? req.locale)
}

export const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['pages', 'posts'],
    overrides: {
      labels: collectionLabels(
        '重定向',
        'Redirect',
        'การเปลี่ยนเส้นทาง',
        'إعادة توجيه',
        'Redirects',
        'عمليات إعادة التوجيه',
      ),
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description: 'You will need to rebuild the website when changing this field.',
              },
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formSubmissionOverrides: {
      labels: collectionLabels(
        '表单提交',
        'Form submission',
        'การส่งแบบฟอร์ม',
        'إرسال نموذج',
        'Form submissions',
        'إرسالات النماذج',
      ),
    },
    formOverrides: {
      labels: collectionLabels('表单', 'Form', 'แบบฟอร์ม', 'نموذج', 'Forms', 'النماذج'),
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
  }),
  searchPlugin({
    collections: ['posts'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      labels: collectionLabels(
        '搜索结果',
        'Search result',
        'ผลการค้นหา',
        'نتيجة البحث',
        'Search results',
        'نتائج البحث',
      ),
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
    },
  }),
  mcpPluginConfig,
]
