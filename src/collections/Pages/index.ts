import { readingBlocks } from '../../blocks/Reading/config'
import { interactionBlocks } from '../../blocks/Interaction/config'
import { trustBlocks } from '../../blocks/Trust/config'
import { adminLabel, collectionLabels } from '@/utilities/adminLabels'
import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Archive } from '../../blocks/ArchiveBlock/config'
import { CallToAction } from '../../blocks/CallToAction/config'
import { Content } from '../../blocks/Content/config'
import { FormBlock } from '../../blocks/Form/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { hero } from '@/heros/config'
import { slugField } from 'payload'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  labels: collectionLabels('页面', 'Page', 'หน้าเว็บ', 'صفحة', 'Pages', 'الصفحات'),
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    defaultColumns: ['title', 'template', 'slug', '_status', 'updatedAt'],
    pagination: { defaultLimit: 20, limits: [10, 20, 50, 100] },
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      label: adminLabel('标题', 'Title', 'ชื่อเรื่อง', 'العنوان'),
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'template',
      type: 'select',
      label: adminLabel('页面模板', 'Page template', 'เทมเพลตหน้า', 'قالب الصفحة'),
      defaultValue: 'default',
      admin: {
        position: 'sidebar',
        description: '所有语言共用。切换模板会保留 Hero、内容区块和 SEO。可先通过草稿预览效果。',
      },
      options: [
        { label: '默认 · 居中排版', value: 'default' },
        { label: '阅读实验室 · 章节与进度', value: 'readingLab' },
        { label: '交互实验室 · 章节与选型', value: 'interactionLab' },
        { label: '轮毂制造 · 工艺图解', value: 'wheelManufacturing' },
        { label: '轮胎产品 · 图文导购', value: 'tireProducts' },
        { label: '轮胎制造 · 分步流程', value: 'tireManufacturing' },
        { label: '定制铝制品 · 分栏询价', value: 'customAluminum' },
      ],
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [hero],
          label: adminLabel('首屏', 'Hero', 'ส่วนหัวหน้าเว็บ', 'واجهة الصفحة'),
        },
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              blocks: [CallToAction, Content, MediaBlock, Archive, FormBlock, ...trustBlocks, ...interactionBlocks, ...readingBlocks],
              required: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: adminLabel('页面内容', 'Content', 'เนื้อหา', 'المحتوى'),
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
              overrides: {
                localized: true,
                admin: {
                  description:
                    'Browser title and search result title (localized per content locale).',
                },
              },
            }),
            MetaImageField({
              relationTo: 'media',
              overrides: {
                localized: true,
                admin: {
                  description: 'Open Graph / social share image (localized).',
                },
              },
            }),

            MetaDescriptionField({
              overrides: {
                localized: true,
                admin: {
                  description: 'Search result summary (localized per content locale).',
                },
              },
            }),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    slugField(),
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
