import {
  MetaTitleField,
  MetaDescriptionField,
  MetaImageField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { adminLabel, collectionLabels } from '@/utilities/adminLabels'
import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { validateProductAttributes } from './validateProductAttributes'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: collectionLabels('产品', 'Product', 'สินค้า', 'منتج', 'Products', 'المنتجات'),
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'model', 'slug', 'updatedAt'],
    useAsTitle: 'name',
  },
  hooks: {
    beforeValidate: [validateProductAttributes],
  },
  fields: [
    {
      name: 'model',
      type: 'text',
      index: true,
      label: adminLabel('型号', 'Model', 'รุ่น', 'الطراز'),
      admin: {
        description: '型号 / 物料号，用于全站搜索、排序与询盘识别。',
        position: 'sidebar',
      },
    },
    {
      name: 'slug',
      type: 'text',
      index: true,
      label: adminLabel('网址别名', 'URL slug', 'ส่วนท้าย URL', 'مسار الرابط'),
      admin: {
        description: '产品详情页路径：/products/<slug>，建议使用小写英文与连字符。',
        position: 'sidebar',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: adminLabel('基础信息', 'Basic information', 'ข้อมูลพื้นฐาน', 'المعلومات الأساسية'),
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
              localized: true,
              label: adminLabel('产品名称', 'Product name', 'ชื่อสินค้า', 'اسم المنتج'),
            },
            {
              name: 'description',
              type: 'textarea',
              localized: true,
              label: adminLabel('产品描述', 'Description', 'รายละเอียดสินค้า', 'وصف المنتج'),
              admin: {
                description: '展示在 PDP 标题下方与「产品概览」中；也是搜索匹配的字段之一。',
              },
            },
            {
              name: 'keywords',
              type: 'textarea',
              localized: true,
              label: adminLabel('关键词', 'Keywords', 'คำสำคัญ', 'الكلمات المفتاحية'),
              admin: {
                description:
                  '用逗号分隔（如：离心泵, 不锈钢泵, chemical pump），用于搜索建议与筛选。',
              },
            },
            {
              name: 'applications',
              type: 'textarea',
              localized: true,
              label: adminLabel('应用场景', 'Applications', 'การใช้งาน', 'الاستخدامات'),
              admin: {
                description:
                  '用逗号分隔（如：水处理, 食品加工, 化工介质输送），用于搜索与 PDP 标签。',
              },
            },
          ],
        },
        {
          label: adminLabel('图片与图库', 'Images', 'รูปภาพ', 'الصور'),
          fields: [
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: adminLabel('主图', 'Main image', 'ภาพหลัก', 'الصورة الرئيسية'),
              admin: {
                description:
                  '产品的第一张图 / 封面图。用于搜索卡片、相关产品、RFQ 产品和进入 PDP 时的画廊首图。',
              },
            },
            {
              name: 'gallery',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              label: adminLabel('图库', 'Gallery', 'แกลเลอรี', 'معرض الصور'),
              admin: {
                description:
                  '除主图外的补充图片（细节图、场景图、结构图等），可上传多张；顺序即 PDP 缩略图顺序。前端画廊 = 主图 + 这里的图片（自动去重）。建议上传 3 张，凑成 4 图画廊。',
              },
            },
          ],
        },
        {
          label: adminLabel('价格与交易', 'Pricing and terms', 'ราคาและเงื่อนไข', 'الأسعار والشروط'),
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'priceMin',
                  type: 'number',
                  min: 0,
                  label: adminLabel(
                    '最低价（美元）',
                    'Minimum price (USD)',
                    'ราคาต่ำสุด (USD)',
                    'أدنى سعر (دولار)',
                  ),
                  admin: {
                    description: '价格区间下限，例如 120。',
                    width: '50%',
                  },
                },
                {
                  name: 'priceMax',
                  type: 'number',
                  min: 0,
                  label: adminLabel(
                    '最高价（美元）',
                    'Maximum price (USD)',
                    'ราคาสูงสุด (USD)',
                    'أعلى سعر (دولار)',
                  ),
                  admin: {
                    description: '价格区间上限，例如 430。',
                    width: '50%',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'moq',
                  type: 'number',
                  min: 1,
                  label: adminLabel('最小起订量', 'MOQ', 'จำนวนสั่งซื้อขั้นต่ำ', 'الحد الأدنى للطلب'),
                  admin: {
                    description: 'Minimum order quantity，数量选择器的最小值与 PDP 展示。',
                    width: '50%',
                  },
                },
                {
                  name: 'soldCount',
                  type: 'number',
                  min: 0,
                  defaultValue: 0,
                  label: adminLabel('已售数量', 'Units sold', 'จำนวนที่ขาย', 'الكمية المباعة'),
                  admin: {
                    description: 'PDP 顶部「已售 N 件」展示（演示数据，可接入真实订单统计）。',
                    width: '50%',
                  },
                },
              ],
            },
            {
              name: 'leadTime',
              type: 'text',
              localized: true,
              label: adminLabel('交期', 'Lead time', 'ระยะเวลาจัดส่ง', 'مدة التوريد'),
              admin: {
                description: '按语言展示，例如：7–15 天 / 7–15 days / 7–15 วัน / 7–15 يومًا。',
              },
            },
          ],
        },
        {
          label: adminLabel('品类参数', 'Category attributes', 'คุณสมบัติหมวดหมู่', 'خصائص الفئة'),
          fields: [
            {
              name: 'category',
              type: 'relationship',
              relationTo: 'product-categories',
              label: adminLabel('产品品类', 'Category', 'หมวดหมู่', 'الفئة'),
              admin: {
                description:
                  '选择产品所属品类（如「锻造轮毂」「旋压轮毂」）；下方「产品参数」会根据该品类的参数模板自动生成对应输入项。',
              },
            },
            {
              name: 'attributeValues',
              type: 'json',
              label: adminLabel('产品参数', 'Attributes', 'คุณสมบัติ', 'الخصائص'),
              admin: {
                description:
                  '由所选品类的参数模板自动生成，保存为 { [attributeKey]: value }；无需手写 JSON。',
                components: {
                  Field: '@/components/admin/CategoryAttributesField#CategoryAttributesField',
                },
              },
            },
          ],
        },
        {
          label: adminLabel('轮毂 SKU', 'Wheel SKUs', 'SKU ล้อ', 'رموز الجنوط'),
          fields: [
            {
              name: 'skus',
              labels: { singular: 'SKU', plural: 'SKU' },
              type: 'array',
              label: adminLabel('可供货组合', 'Supply options', 'ตัวเลือกสินค้า', 'خيارات التوريد'),
              maxRows: 200,
              admin: {
                description:
                  '一行代表一个完整组合。启用后，产品中心仅展示可供货行。全部停供请取消勾选，清空数组会恢复旧版变体。',
              },
              validate: (rows) => {
                const codes = (rows ?? []).map((row) =>
                  String(row && typeof row === 'object' && 'code' in row ? row.code : '')
                    .trim()
                    .toUpperCase(),
                )
                return new Set(codes).size === codes.length || '同一产品下 SKU 编码不能重复'
              },
              fields: [
                {
                  name: 'code',
                  label: adminLabel('SKU 编码', 'SKU code', 'รหัส SKU', 'رمز SKU'),
                  type: 'text',
                  required: true,
                  maxLength: 64,
                  validate: (value: string | null | undefined) =>
                    /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(value || '') ||
                    '请使用字母、数字、点、下划线或短横线',
                },
                {
                  name: 'available',
                  type: 'checkbox',
                  label: adminLabel('可供货', 'Available', 'พร้อมจำหน่าย', 'متوفر'),
                  defaultValue: true,
                },
                {
                  name: 'diameter',
                  type: 'select',
                  required: true,
                  label: adminLabel(
                    '直径（英寸）',
                    'Diameter (in)',
                    'เส้นผ่านศูนย์กลาง (นิ้ว)',
                    'القطر (بوصة)',
                  ),
                  options: ['17', '18', '19', '20', '21', '22'],
                },
                {
                  name: 'widthJ',
                  type: 'select',
                  required: true,
                  label: adminLabel('宽度', 'Width', 'ความกว้าง', 'العرض'),
                  options: ['7.5J', '8J', '8.5J', '9J', '9.5J', '10J'],
                },
                {
                  name: 'pcd',
                  type: 'text',
                  label: adminLabel('孔距 PCD', 'PCD', 'ระยะรู PCD', 'تباعد الثقوب PCD'),
                  required: true,
                  validate: (v: string | null | undefined) =>
                    /^\d{1,2}×\d{2,3}(\.\d+)?$/.test(v || '') || '示例 5×114.3',
                  hooks: {
                    beforeValidate: [
                      ({ value }) =>
                        typeof value === 'string'
                          ? value.replace(/\s/g, '').replace(/[xX*]/, '×')
                          : value,
                    ],
                  },
                },
                {
                  name: 'offset',
                  type: 'number',
                  label: adminLabel(
                    '偏距 ET (mm)',
                    'Offset ET (mm)',
                    'ออฟเซ็ต ET (มม.)',
                    'الإزاحة ET (مم)',
                  ),
                  required: true,
                  min: -150,
                  max: 150,
                },
                {
                  name: 'finish',
                  type: 'select',
                  label: adminLabel('颜色 / 表面处理', 'Finish', 'สีและผิวสัมผัส', 'اللون والتشطيب'),
                  required: true,
                  options: [
                    {
                      label: adminLabel('拉丝灰', 'Brushed grey', 'เทาขัด', 'رمادي مصقول'),
                      value: 'brushed-grey',
                    },
                    {
                      label: adminLabel('哑光黑', 'Matte black', 'ดำด้าน', 'أسود مطفي'),
                      value: 'matte-black',
                    },
                    {
                      label: adminLabel('亮黑', 'Gloss black', 'ดำเงา', 'أسود لامع'),
                      value: 'gloss-black',
                    },
                    { label: adminLabel('古铜', 'Bronze', 'บรอนซ์', 'برونزي'), value: 'bronze' },
                    { label: adminLabel('金色', 'Gold', 'ทอง', 'ذهبي'), value: 'gold' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: adminLabel(
            '规格、变体与定制',
            'Variants and customization',
            'ตัวเลือกและการปรับแต่ง',
            'الخيارات والتخصيص',
          ),
          fields: [
            {
              name: 'variants',
              type: 'textarea',
              localized: true,
              label: adminLabel(
                '规格变体 (JSON)',
                'Variants (JSON)',
                'ตัวเลือก (JSON)',
                'المتغيرات (JSON)',
              ),
              admin: {
                description:
                  'JSON 数组：分组 [{ "key": "flow", "label": "流量", "display": "buttons" | "swatches", "options": [{ "label": "10 m³/h" }, { "label": "抛光不锈钢", "swatch": "#cbd5e1", "priceAdjustment": 10 }] }]。display=swatches 时显示色块。',
              },
            },
            {
              name: 'specs',
              type: 'textarea',
              localized: true,
              label: adminLabel(
                '规格参数 (JSON)',
                'Specifications (JSON)',
                'ข้อมูลจำเพาะ (JSON)',
                'المواصفات (JSON)',
              ),
              admin: {
                description:
                  'JSON 数组：规格行 [{ "label": "材质", "value": "SS304 / SS316L" }]，展示在 PDP 规格表。',
              },
            },
            {
              name: 'customizations',
              type: 'textarea',
              localized: true,
              label: adminLabel(
                '定制选项 (JSON)',
                'Customizations (JSON)',
                'การปรับแต่ง (JSON)',
                'التخصيص (JSON)',
              ),
              admin: {
                description:
                  'JSON 数组：定制项 [{ "label": "定制 Logo 与铭牌", "price": "+$0", "note": "起订量 4 件" }]，展示在 PDP 购买面板折叠区。',
              },
            },
          ],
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
            MetaTitleField({ overrides: { localized: true } }),
            MetaDescriptionField({ overrides: { localized: true } }),
            MetaImageField({ relationTo: 'media', overrides: { localized: true } }),
            PreviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              hasGenerateFn: false,
            }),
          ],
        },
      ],
    },
  ],
}
