import { adminLabel, siteGroup } from '@/utilities/adminLabels'
import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { rows, localizedText, destination } from '@/globals/fields'
import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: adminLabel('页脚', 'Footer', 'ส่วนท้าย', 'تذييل الصفحة'),
  admin: {
    group: siteGroup,
    description: '管理各语言的 Astryx 页脚。品牌和联系方式在「站点设置」中修改。',
  },
  access: { read: () => true, update: authenticated },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: '页脚导航',
          fields: [
            localizedText('groupsLabel', '导航名称'),
            {
              name: 'groups',
              label: '链接分组',
              type: 'array',
              localized: true,
              admin: rows,
              fields: [
                { name: 'title', label: '分组标题', type: 'text', required: true },
                { name: 'key', label: '分组标识（可选）', type: 'text' },
                {
                  name: 'links',
                  label: '链接',
                  type: 'array',
                  admin: rows,
                  fields: [
                    { name: 'label', type: 'text', label: '链接名称', required: true },
                    destination(),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: '询价区',
          fields: [
            {
              name: 'cta',
              type: 'group',
              label: '询价引导',
              fields: [
                localizedText('eyebrow', '引导语'),
                localizedText('heading', '主标题'),
                localizedText('body', '说明'),
                localizedText('replyNote', '回复时间'),
                localizedText('primary', '询价按钮'),
                localizedText('secondary', '次按钮'),
                destination('secondaryHref', '次按钮链接', false),
              ],
            },
          ],
        },
        {
          label: '品牌与联系',
          fields: [
            localizedText('description', '品牌简介'),
            localizedText('standardsLabel', '认证标题'),
            {
              name: 'standards',
              type: 'array',
              label: '认证列表',
              admin: rows,
              fields: [{ type: 'text', name: 'label', label: '名称', required: true }],
            },
            {
              name: 'contact',
              type: 'group',
              label: '联系信息的显示名称',
              fields: [
                localizedText('title', '区域标题'),
                localizedText('emailLabel', '邮箱标签'),
                localizedText('phoneLabel', '电话标签'),
                localizedText('addressLabel', '地址标签'),
                localizedText('hoursLabel', '营业时间标签'),
              ],
            },
          ],
        },
        {
          label: '社交渠道',
          fields: [
            {
              name: 'external',
              type: 'group',
              label: '外部渠道',
              fields: [
                localizedText('title', '区域标题'),
                localizedText('note', '说明'),
                localizedText('opensInNewTab', '新窗口提示'),
                {
                  name: 'channels',
                  type: 'array',
                  label: '渠道',
                  localized: true,
                  admin: rows,
                  fields: [
                    { name: 'label', type: 'text', label: '名称', required: true },
                    { name: 'description', type: 'text', label: '说明' },
                    {
                      name: 'platform',
                      type: 'select',
                      label: '平台图标',
                      required: true,
                      options: ['linkedin', 'youtube', 'facebook', 'instagram', 'alibaba'],
                    },
                    destination(),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: '版权与法律',
          fields: [
            {
              name: 'legal',
              type: 'group',
              label: '底栏',
              fields: [
                localizedText('note', '版权说明'),
                localizedText('label', '导航名称'),
                {
                  name: 'links',
                  type: 'array',
                  label: '底部链接',
                  localized: true,
                  admin: rows,
                  fields: [
                    { name: 'label', type: 'text', label: '链接名称', required: true },
                    destination(),
                  ],
                },
              ],
            },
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
                  RowLabel: '@/Footer/RowLabel#RowLabel',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
