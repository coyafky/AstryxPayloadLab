import { adminLabel, siteGroup } from '@/utilities/adminLabels'
import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { rows, localizedText, destination } from '@/globals/fields'
import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'

export const Header: GlobalConfig = {
  slug: 'header',
  label: adminLabel('页头', 'Header', 'ส่วนหัว', 'رأس الصفحة'),
  admin: {
    group: siteGroup,
    description: '管理各语言的 Astryx 页头。品牌和询价链接在「站点设置」中修改。',
  },
  access: { read: () => true, update: authenticated },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: '主导航',
          fields: [
            {
              name: 'groups',
              label: '导航分组',
              type: 'array',
              localized: true,
              admin: rows,
              fields: [
                { name: 'label', label: '菜单名称', type: 'text', required: true },
                {
                  name: 'key',
                  label: '分组标识（可选）',
                  type: 'text',
                  admin: { position: 'sidebar' },
                },
                {
                  name: 'items',
                  label: '菜单链接',
                  type: 'array',
                  admin: rows,
                  minRows: 1,
                  required: true,
                  fields: [
                    { name: 'title', type: 'text', label: '标题', required: true },
                    { name: 'description', type: 'text', label: '说明' },
                    destination(),
                    {
                      name: 'icon',
                      type: 'select',
                      label: '图标',
                      defaultValue: 'factory',
                      options: [
                        'pump',
                        'valve',
                        'motor',
                        'custom',
                        'factory',
                        'shield',
                        'test',
                        'rnd',
                        'shipping',
                        'case',
                        'faq',
                        'quote',
                      ],
                    },
                  ],
                },
                {
                  name: 'featured',
                  type: 'group',
                  label: '推荐区域（可选）',
                  fields: [
                    { name: 'title', type: 'text', label: '推荐标题' },
                    { name: 'description', type: 'textarea', label: '推荐说明' },
                    { name: 'linkLabel', type: 'text', label: '按钮文字' },
                    destination('linkHref', '推荐链接', false),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: '按钮与标签',
          fields: [
            localizedText('requestQuote', '询价按钮'),
            localizedText('navLabel', '导航名称'),
            localizedText('languageLabel', '语言切换名称'),
          ],
        },
        {
          label: '博客模板导航',
          fields: [
            {
              name: 'navItems',
              label: '原模板链接（仅用于 Posts 等非本地化页面）',
              type: 'array',
              fields: [
                link({
                  appearances: false,
                }),
              ],
              maxRows: 6,
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: '@/Header/RowLabel#RowLabel',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
