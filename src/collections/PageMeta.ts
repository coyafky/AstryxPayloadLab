import { collectionLabels } from '@/utilities/adminLabels'
import type { CollectionConfig } from 'payload'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'

export const PageMeta: CollectionConfig = {
  slug: 'page-meta',
  labels: collectionLabels(
    '页面元数据',
    'Page metadata',
    'ข้อมูลเมตาของหน้า',
    'بيانات الصفحة',
    'Page metadata',
  ),
  admin: {
    useAsTitle: 'route',
    defaultColumns: ['route', 'label', 'updatedAt'],
    description:
      '集中管理「代码路由页面」的 SEO / Meta（首页、产品中心、对比页、搜索、RFQ、法律页等）。每个页面一条记录，按 route key 匹配；缺省字段回退到代码默认值。',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'route',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          label: '页面标识 Route key',
          admin: {
            description:
              '代码路由使用的稳定标识：home / products / compare / search / rfq / legal / nav-lab / astryx-lab。',
            width: '50%',
          },
        },
        {
          name: 'label',
          type: 'text',
          label: '页面名称 Label',
          admin: {
            description: '仅用于后台识别，例如：首页 Home。',
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'path',
      type: 'text',
      label: '路径示例 Path',
      admin: {
        description: '可选，仅说明用途：例如 /[locale] 或 /[locale]/products。',
      },
    },
    {
      name: 'meta',
      type: 'group',
      localized: true,
      label: 'Meta / SEO',
      fields: [
        OverviewField({
          titlePath: 'meta.title',
          descriptionPath: 'meta.description',
          imagePath: 'meta.image',
          titleOverrides: { minLength: 2, maxLength: 60 },
          descriptionOverrides: { minLength: 10, maxLength: 160 },
        }),
        MetaTitleField({
          overrides: {
            localized: true,
            label: 'Meta 标题 Title',
            admin: {
              description: '浏览器标题与搜索结果标题；留空则使用页面代码中的默认标题。',
            },
          },
        }),
        MetaDescriptionField({
          overrides: {
            localized: true,
            label: 'Meta 描述 Description',
            admin: {
              description: '搜索结果摘要，建议 70–160 字符；留空则使用页面默认描述。',
            },
          },
        }),
        MetaImageField({
          relationTo: 'media',
          overrides: {
            localized: true,
            label: '社交分享图 OG image',
            admin: {
              description: '用于 Open Graph / 社交分享；留空则使用站点默认分享图。',
            },
          },
        }),
        PreviewField({
          hasGenerateFn: false,
          titlePath: 'meta.title',
          descriptionPath: 'meta.description',
        }),
      ],
    },
  ],
}
