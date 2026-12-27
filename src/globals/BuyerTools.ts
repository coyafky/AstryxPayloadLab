import type { GlobalConfig } from 'payload'
import { revalidateTag } from 'next/cache'
import { authenticated } from '@/access/authenticated'
import { adminLabel as l, siteGroup } from '@/utilities/adminLabels'
import { localizedText } from './fields'

export const BuyerTools: GlobalConfig = {
  slug: 'buyer-tools',
  label: l('采购组件', 'Buyer tools', 'เครื่องมือผู้ซื้อ', 'أدوات المشترين'),
  admin: {
    group: siteGroup,
    description:
      '产品列表和详情页使用这些组件。可切换内容语言修改文案，留空使用对应语言的默认文案。',
  },
  access: { read: () => true, update: authenticated },
  fields: [
    { name: 'recent', type: 'checkbox', defaultValue: true, label: '最近浏览 · Recently viewed' },
    {
      name: 'recentLimit',
      type: 'number',
      min: 1,
      max: 12,
      defaultValue: 4,
      label: '展示数量',
      validate: (v: number | null | undefined) => (Number.isInteger(v) ? true : '请输入整数'),
    },
    localizedText('recentTitle', '最近浏览标题'),
    { name: 'quick', type: 'checkbox', defaultValue: true, label: '快速预览 · Quick view' },
    localizedText('quickLabel', '预览按钮'),
    {
      name: 'sticky',
      type: 'checkbox',
      defaultValue: true,
      label: '详情页粘性询价栏 · Sticky inquiry bar',
    },
    localizedText('stickyLabel', '粘性栏询价按钮'),
    {
      name: 'download',
      type: 'checkbox',
      defaultValue: true,
      label: '目录下载 · Catalog download',
    },
    localizedText('downloadLabel', '目录下载按钮及 PDF 标题'),
    localizedText('downloadIntro', '目录下载说明'),
    {
      name: 'catalogProducts',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      maxRows: 100,
      label: '目录产品',
      admin: { description: '留空选取已分配品类的产品。已配置 SKU 的产品只展示可供货 SKU。' },
    },
    {
      name: 'banner',
      type: 'checkbox',
      defaultValue: true,
      label: '推广横幅 · Campaign banner',
      admin: { description: '在「推广活动」中配置来源、展示条件和内容。' },
    },
  ],
  hooks: {
    afterChange: [
      ({ doc, context }) => {
        if (!context.disableRevalidate) revalidateTag('global_buyer-tools', { expire: 0 })
        return doc
      },
    ],
  },
}
