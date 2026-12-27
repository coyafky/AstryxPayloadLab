import { adminLabel, siteGroup } from '@/utilities/adminLabels'
import type { Block, Field, GlobalConfig } from 'payload'
import { revalidateTag } from 'next/cache'
import { authenticated } from '@/access/authenticated'
import { destination, localizedText } from './fields'

const messaging = (): Field[] => [
  {
    name: 'phone',
    type: 'text',
    label: 'WhatsApp 国际号码',
    admin: { description: '留空使用站点设置中的电话。请先核实号码已开通 WhatsApp。' },
    validate: (value: string | null | undefined) =>
      !value ||
      /^\+?[1-9]\d{6,14}$/.test(value.replace(/[\s()-]/g, '')) ||
      '请输入带国家区号的国际号码',
  },
  {
    name: 'message',
    type: 'textarea',
    localized: true,
    label: '预填消息',
    admin: { description: '可用 {product}、{model}、{quantity}、{url}。默认自动带入商品和数量。' },
  },
]
function tool(slug: string, label: string, fields: Field[] = []): Block {
  return {
    slug,
    labels: { singular: label, plural: label },
    fields: [
      { name: 'enabled', type: 'checkbox', label: '启用', defaultValue: true },
      localizedText('label', '按钮名称（可选）'),
      {
        name: 'device',
        type: 'select',
        label: '显示设备',
        defaultValue: 'all',
        options: [
          { label: '全部', value: 'all' },
          { label: '仅桌面', value: 'desktop' },
          { label: '仅手机', value: 'mobile' },
        ],
      },
      ...fields,
    ],
  }
}
const blocks: Block[] = [
  tool('whatsapp', 'WhatsApp 聊天', messaging()),
  tool('email', '邮件联系', [
    { name: 'address', type: 'email', label: '邮箱（留空使用站点销售邮箱）' },
    localizedText('subject', '邮件主题'),
  ]),
  tool('qrCode', '二维码', [
    {
      name: 'source',
      type: 'select',
      label: '二维码来源',
      defaultValue: 'whatsapp',
      required: true,
      options: [
        { label: 'WhatsApp 聊天', value: 'whatsapp' },
        { label: '当前页面', value: 'page' },
        { label: '指定链接', value: 'link' },
        { label: '上传图片（如微信二维码）', value: 'image' },
      ],
    },
    {
      name: 'chat',
      type: 'group',
      label: '聊天设置',
      admin: { condition: (_, s) => s.source === 'whatsapp' },
      fields: messaging(),
    },
    {
      ...destination(),
      admin: { ...destination().admin, condition: (_, s) => s.source === 'link' },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: '二维码图片',
      required: true,
      filterOptions: { mimeType: { like: 'image/' } },
      admin: { condition: (_, s) => s.source === 'image' },
    },
    localizedText('caption', '扫码说明'),
  ]),
  tool('quickQuote', '快速询价'),
  tool('backToTop', '返回顶部'),
  tool('customLink', '自定义链接', [
    destination(),
    { type: 'checkbox', name: 'newTab', label: '在新窗口打开', defaultValue: true },
  ]),
]

export const FloatingTools: GlobalConfig = {
  slug: 'floating-tools',
  label: adminLabel('悬浮工具栏', 'Floating tools', 'แถบเครื่องมือลอย', 'شريط الأدوات العائم'),
  admin: {
    group: siteGroup,
    description: '拖动区块调整顺序。布局、号码和显示范围由各语言共用，按钮和消息可翻译。',
  },
  access: { read: () => true, update: authenticated },
  fields: [
    { type: 'checkbox', name: 'enabled', label: '启用悬浮工具栏', defaultValue: false },
    {
      type: 'row',
      fields: [
        { type: 'checkbox', name: 'desktop', label: '桌面端显示', defaultValue: true },
        { type: 'checkbox', name: 'mobile', label: '移动端显示', defaultValue: true },
        {
          type: 'select',
          name: 'position',
          label: '停靠位置',
          defaultValue: 'right',
          options: [
            { label: '右侧', value: 'right' },
            { label: '左侧', value: 'left' },
          ],
        },
      ],
    },
    localizedText('label', '联系入口名称'),
    {
      name: 'scope',
      type: 'select',
      label: '显示范围',
      defaultValue: 'all',
      options: [
        { label: '全站', value: 'all' },
        { label: '只在指定页面显示', value: 'include' },
        { label: '排除指定页面', value: 'exclude' },
      ],
    },
    {
      name: 'paths',
      type: 'textarea',
      label: '页面路径',
      required: true,
      admin: {
        condition: (_, s) => s.scope === 'include' || s.scope === 'exclude',
        description:
          '每行一条，不含语言前缀。/ 表示首页，/products 表示产品列表，/products/* 匹配所有产品详情页。',
      },
    },
    { name: 'tools', type: 'blocks', label: '工具列表', blocks, admin: { initCollapsed: true } },
  ],
  hooks: {
    afterChange: [
      ({ doc, context }) => {
        if (!context.disableRevalidate) revalidateTag('global_floating-tools', { expire: 0 })
        return doc
      },
    ],
  },
}
