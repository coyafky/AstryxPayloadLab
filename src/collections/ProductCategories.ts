import { adminLabel, collectionLabels } from '@/utilities/adminLabels'
import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'

export const ProductCategories: CollectionConfig = {
  slug: 'product-categories',
  labels: collectionLabels(
    '产品品类',
    'Product category',
    'หมวดหมู่สินค้า',
    'فئة المنتج',
    'Product categories',
    'فئات المنتجات',
  ),
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'slug', 'updatedAt'],
    useAsTitle: 'name',
    group: adminLabel('产品管理', 'Catalog', 'แค็ตตาล็อก', 'الكتالوج'),
    description:
      '定义不同产品品类的参数模板。产品选择品类后，后台会按这里的字段自动生成参数输入框，PDP 按分组展示。',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      label: adminLabel('品类名称', 'Category name', 'ชื่อหมวดหมู่', 'اسم الفئة'),
      admin: {
        description: '例如：锻造轮毂 / 旋压轮毂。',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: '品类 Slug',
      admin: {
        description: '稳定英文标识，用于接口与筛选，例如 forged-wheels。',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      label: '品类说明 Description',
    },
    {
      name: 'attributes',
      type: 'array',
      label: '参数模板 Attributes',
      labels: {
        singular: '参数 Attribute',
        plural: '参数 Attributes',
      },
      minRows: 1,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/collections/ProductCategoryAttributeRowLabel#ProductAttributeRowLabel',
        },
        description:
          '定义该品类产品的参数输入项。每个参数有稳定的 key、类型、单位、分组、是否必填/可筛选/核心参数；类型为「下拉选项」时可配置选项与四语标签。',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'key',
              type: 'text',
              required: true,
              label: '参数 Key',
              admin: {
                description:
                  '英文 snake_case，例如 diameter / pcd / centerBore / weight；产品参数值按 key 存储。',
                width: '50%',
              },
            },
            {
              name: 'type',
              type: 'select',
              required: true,
              defaultValue: 'text',
              label: '字段类型 Type',
              admin: {
                width: '50%',
              },
              options: [
                { label: '文本 Text', value: 'text' },
                { label: '数字 Number', value: 'number' },
                { label: '下拉选项 Select', value: 'select' },
                { label: '布尔 Boolean', value: 'boolean' },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
              localized: true,
              label: '参数名称 Label',
              admin: {
                description: '展示在后台输入框与 PDP 规格表中的名称（支持四语本地化）。',
                width: '50%',
              },
            },
            {
              name: 'unit',
              type: 'text',
              label: '单位 Unit',
              admin: {
                description: '非本地化单位：如 "、mm、kg、J 值请直接写进选项名称。',
                width: '50%',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'group',
              type: 'text',
              localized: true,
              label: '分组 Group',
              admin: {
                description:
                  'PDP 规格表分组，例如：尺寸 Size / 安装参数 Fitment / 外观与附件 / 性能与工艺。',
                width: '50%',
              },
            },
            {
              name: 'highlight',
              type: 'checkbox',
              defaultValue: false,
              label: '核心参数 Key attribute',
              admin: {
                description: '勾选后会在 PDP 顶部「核心参数」卡片中展示。',
                width: '50%',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'required',
              type: 'checkbox',
              defaultValue: false,
              label: '必填 Required',
              admin: {
                description: '保存产品时校验该参数必须填写。',
                width: '50%',
              },
            },
            {
              name: 'filterable',
              type: 'checkbox',
              defaultValue: false,
              label: '可筛选 Filterable',
              admin: {
                description: '预留给产品列表分面筛选，例如按尺寸/PCD/材质筛选。',
                width: '50%',
              },
            },
          ],
        },
        {
          name: 'options',
          type: 'array',
          label: '选项 Options',
          labels: {
            singular: '选项 Option',
            plural: '选项 Options',
          },
          admin: {
            initCollapsed: true,
            condition: (_data, siblingData) => siblingData?.type === 'select',
            description:
              '仅「下拉选项」类型需要：option 的 value 是写入产品参数的值，label 是展示文字（支持四语本地化）。',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'value',
                  type: 'text',
                  required: true,
                  label: '选项值 Value',
                  admin: { width: '50%' },
                },
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                  localized: true,
                  label: '选项名称 Label',
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
        {
          name: 'helpText',
          type: 'text',
          localized: true,
          label: '提示文字 Help text',
          admin: {
            description: '可选：展示在参数输入框下方的提示。',
          },
        },
      ],
    },
  ],
}
