import { adminLabel, collectionLabels } from '@/utilities/adminLabels'
import type { CollectionConfig } from 'payload'

import { authenticated } from '../access/authenticated'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: collectionLabels(
    '询盘',
    'Inquiry',
    'คำขอใบเสนอราคา',
    'طلب عرض سعر',
    'Inquiries',
    'طلبات عروض الأسعار',
  ),
  defaultSort: '-createdAt',
  admin: {
    listSearchableFields: ['email', 'name', 'company', 'trafficSource', 'campaign'],
    defaultColumns: [
      'name',
      'company',
      'trafficSource',
      'campaign',
      'quantity',
      'notification',
      'status',
      'createdAt',
    ],
    useAsTitle: 'email',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  fields: [
    {
      name: 'name',
      label: adminLabel('姓名', 'Name', 'ชื่อ', 'الاسم'),
      type: 'text',
      required: true,
    },
    {
      name: 'company',
      label: adminLabel('公司', 'Company', 'บริษัท', 'الشركة'),
      type: 'text',
    },
    {
      name: 'email',
      label: adminLabel('电子邮箱', 'Email', 'อีเมล', 'البريد الإلكتروني'),
      type: 'email',
      required: true,
    },
    {
      name: 'phone',
      label: adminLabel('电话', 'Phone', 'โทรศัพท์', 'الهاتف'),
      type: 'text',
    },
    {
      name: 'country',
      label: adminLabel('国家或地区', 'Country or region', 'ประเทศหรือภูมิภาค', 'البلد أو المنطقة'),
      type: 'text',
    },
    {
      name: 'quantity',
      label: adminLabel('总数量', 'Total quantity', 'จำนวนรวม', 'الكمية الإجمالية'),
      type: 'number',
      min: 0,
    },
    {
      name: 'message',
      label: adminLabel('询盘留言', 'Message', 'ข้อความ', 'الرسالة'),
      type: 'textarea',
      required: true,
    },
    {
      name: 'product',
      label: adminLabel('产品', 'Product', 'สินค้า', 'المنتج'),
      type: 'relationship',
      relationTo: 'products',
    },
    {
      name: 'items',
      label: adminLabel('询价明细', 'Quote items', 'รายการสินค้า', 'بنود الطلب'),
      type: 'array',
      maxRows: 100,
      admin: {
        readOnly: true,
        description: '保留提交时的型号、名称、规格和数量。单品旧询盘仍使用 Product 字段。',
      },
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', label: '关联产品' },
        { name: 'sku', label: 'SKU 编码', type: 'text' },
        { name: 'model', type: 'text', label: '型号' },
        { name: 'name', type: 'text', required: true, label: '产品名称' },
        { name: 'specification', type: 'textarea', label: '所选规格' },
        { name: 'quantity', type: 'number', min: 1, required: true, label: '采购数量' },
      ],
    },
    {
      name: 'locale',
      label: adminLabel('内容语言', 'Content locale', 'ภาษาเนื้อหา', 'لغة المحتوى'),
      type: 'select',
      required: true,
      options: ['en', 'zh', 'th', 'ar'],
    },
    {
      name: 'sourcePath',
      label: adminLabel('提交页面', 'Submission page', 'หน้าที่มา', 'صفحة المصدر'),
      type: 'text',
    },
    {
      name: 'trafficSource',
      type: 'text',
      index: true,
      label: adminLabel('首次来源', 'First touch', 'แหล่งแรก', 'المصدر الأول'),
      admin: { readOnly: true },
    },
    {
      name: 'campaign',
      type: 'text',
      index: true,
      label: adminLabel('推广活动', 'Campaign', 'แคมเปญ', 'الحملة'),
      admin: { readOnly: true },
    },
    {
      name: 'journey',
      type: 'json',
      label: adminLabel('访客旅程', 'Visitor journey', 'เส้นทางผู้เข้าชม', 'رحلة الزائر'),
      admin: { readOnly: true, components: { Field: '@/components/admin/journeys/Timeline' } },
    },
    {
      name: 'notification',
      type: 'select',
      label: adminLabel('销售通知', 'Sales notification', 'แจ้งฝ่ายขาย', 'إشعار المبيعات'),
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: '已发送表示邮件服务器已接收。历史记录留空。',
      },
      options: [
        { label: '未启用', value: 'disabled' },
        { label: '待发送', value: 'pending' },
        { label: '已发送', value: 'sent' },
        { label: '发送失败', value: 'failed' },
      ],
    },
    {
      name: 'customerReceipt',
      type: 'select',
      label: adminLabel('客户确认邮件', 'Customer confirmation', 'อีเมลยืนยันลูกค้า', 'تأكيد العميل'),
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: '已发送表示邮件服务已接收。历史询盘不会补发。',
      },
      options: [
        { label: '未启用', value: 'disabled' },
        { label: '待发送', value: 'pending' },
        { label: '已发送（含 PDF）', value: 'sent' },
        { label: '生成 PDF 失败', value: 'pdf_failed' },
        { label: '发送失败', value: 'failed' },
        { label: '发送频率受限', value: 'limited' },
      ],
    },
    {
      name: 'status',
      label: adminLabel('跟进状态', 'Status', 'สถานะ', 'الحالة'),
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: ['new', 'replied', 'closed'],
    },
  ],
}
