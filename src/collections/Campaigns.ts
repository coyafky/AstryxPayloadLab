import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { collectionLabels } from '@/utilities/adminLabels'
import { locales, localeLabels } from '@/utilities/locales'
import { destination, localizedText } from '@/globals/fields'

export const Campaigns: CollectionConfig = {
  slug: 'campaigns',
  labels: collectionLabels('推广活动', 'Campaign', 'แคมเปญ', 'حملة', 'Campaigns', 'الحملات'),
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'enabled', 'source', 'campaign', 'priority'],
    description: '已填的 UTM 条件必须全部匹配。优先级高的先展示，同级选择最近更新的活动。',
  },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'name', label: '活动名称', type: 'text', required: true },
    { name: 'enabled', label: '启用', type: 'checkbox', defaultValue: false },
    { name: 'priority', label: '优先级', type: 'number', defaultValue: 0, required: true },
    {
      type: 'row',
      fields: [
        { name: 'source', type: 'text', label: 'utm_source', required: true },
        { name: 'medium', type: 'text', label: 'utm_medium' },
        { name: 'campaign', type: 'text', label: 'utm_campaign' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startsAt',
          type: 'date',
          label: '开始时间',
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'endsAt',
          type: 'date',
          label: '结束时间',
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
      ],
    },
    {
      name: 'languages',
      type: 'select',
      hasMany: true,
      label: '目标语言（留空为全部）',
      options: locales.map((value) => ({ label: localeLabels[value], value })),
    },
    {
      name: 'targetPath',
      type: 'text',
      label: '展示路径（不含语言，如 /products，留空为全部站点页面）',
    },
    { ...localizedText('headline', '横幅标题'), required: true },
    localizedText('body', '横幅正文'),
    localizedText('cta', '行动按钮'),
    destination('href', '按钮链接', false),
    {
      name: 'recommended',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      maxRows: 4,
      label: '推荐产品',
    },
  ],
}
export const CatalogLeads: CollectionConfig = {
  slug: 'catalog-leads',
  labels: collectionLabels(
    '目录留资',
    'Catalog lead',
    'ผู้ขอแคตตาล็อก',
    'طلب كتالوج',
    'Catalog leads',
    'طلبات الكتالوج',
  ),
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'company', 'locale', 'source', 'campaign', 'createdAt'],
    description: '仅记录已生成目录的下载请求。与正式询盘分开，不发送邮件。',
  },
  access: { read: authenticated, create: () => false, update: () => false, delete: authenticated },
  fields: [
    { name: 'email', type: 'email', required: true },
    { name: 'company', type: 'text' },
    { name: 'locale', type: 'select', options: [...locales], required: true },
    { name: 'source', type: 'text' },
    { name: 'campaign', type: 'text' },
    { name: 'path', type: 'text' },
    { name: 'models', type: 'textarea', label: '目录型号' },
  ],
}
