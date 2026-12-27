import { adminLabel, siteGroup } from '@/utilities/adminLabels'
import type { GlobalConfig } from 'payload'
import { revalidateTag } from 'next/cache'
import { authenticated } from '@/access/authenticated'
import { destination, localizedText } from './fields'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: adminLabel('站点设置', 'Site settings', 'การตั้งค่าเว็บไซต์', 'إعدادات الموقع'),
  admin: {
    group: siteGroup,
    description: '管理 Astryx 页头和页脚共用的品牌与链接，以及销售联系信息。',
  },
  access: { read: () => true, update: authenticated },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: '品牌与入口',
          fields: [
            localizedText('brand', '品牌名称'),
            localizedText('tagline', '品牌副标题'),
            {
              type: 'upload',
              name: 'logo',
              label: '品牌 Logo（留空使用默认图标）',
              relationTo: 'media',
              filterOptions: { mimeType: { like: 'image/' } },
            },
            destination('brandHref', '品牌入口', false),
            destination('quoteHref', '询价入口', false),
            localizedText('company', '版权主体'),
          ],
        },
        {
          label: '销售联系信息',
          fields: [
            { name: 'email', type: 'email', label: '销售邮箱' },
            { name: 'phone', type: 'text', label: '电话 / WhatsApp' },
            localizedText('address', '工厂地址'),
            localizedText('hours', '营业时间'),
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      ({ doc, context }) => {
        if (!context.disableRevalidate) revalidateTag('global_site-settings', { expire: 0 })
        return doc
      },
    ],
  },
}
