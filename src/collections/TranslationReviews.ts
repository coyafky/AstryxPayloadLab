import { APIError, type CollectionConfig, type PayloadRequest } from 'payload'
import { authenticated } from '../access/authenticated'
import { adminLabel as l } from '@/utilities/adminLabels'
import { localeLabels, locales, isLocale, type Locale } from '@/utilities/locales'
import { sources, type Source } from '@/components/admin/translations/labels'
import { entry, filled, isGlobal, patch, structured } from '@/components/admin/translations/data'

const readonly = { readOnly: true }
const languages = locales.map((value) => ({ label: localeLabels[value], value }))
type GlobalSource = 'header' | 'footer' | 'site-settings' | 'floating-tools' | 'buyer-tools'
type CollectionSource = Exclude<Source, GlobalSource>
async function read(req: PayloadRequest, source: Source, id: number, locale: Locale) {
  const opts = { req, overrideAccess: false, locale, fallbackLocale: false as const, depth: 0 }
  const result = isGlobal(source)
    ? await req.payload.findGlobal({ ...opts, slug: source as GlobalSource })
    : await req.payload.findByID({
        ...opts,
        collection: source as CollectionSource,
        id,
        draft: source === 'pages',
      })
  return { ...result } as Record<string, unknown>
}

export const TranslationReviews: CollectionConfig = {
  slug: 'translation-reviews',
  labels: {
    singular: l('翻译审核', 'Translation review', 'ตรวจคำแปล', 'مراجعة ترجمة'),
    plural: l('翻译审核', 'Translation reviews', 'ตรวจคำแปล', 'مراجعات الترجمة'),
  },
  admin: {
    useAsTitle: 'summary',
    defaultColumns: ['summary', 'status', 'proposal', 'updatedAt'],
    description: l(
      '在翻译管理中心创建候选。核对原文和译文，选择通过或退回后保存。页面写入草稿，其他内容立即生效。',
      'Review the translation and save your decision. Pages become drafts, other changes go live.',
      'บันทึกผลตรวจ หน้าเว็บเป็นฉบับร่าง รายการอื่นมีผลทันที',
      'احفظ قرار المراجعة. الصفحات مسودات وبقية التغييرات فورية.',
    ),
  },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'summary',
      type: 'text',
      admin: readonly,
      label: l('翻译任务', 'Task', 'งาน', 'المهمة'),
    },
    {
      name: 'original',
      type: 'textarea',
      required: true,
      admin: readonly,
      label: l('原文', 'Original', 'ต้นฉบับ', 'الأصل'),
    },
    {
      name: 'proposal',
      type: 'textarea',
      required: true,
      maxLength: 16000,
      label: l('候选译文', 'Proposed text', 'คำแปล', 'الترجمة المقترحة'),
    },
    { name: 'note', type: 'textarea', label: l('审核意见', 'Review note', 'หมายเหตุ', 'ملاحظات') },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      label: l('审核状态', 'Status', 'สถานะ', 'الحالة'),
      options: [
        { value: 'pending', label: l('待审核', 'Pending', 'รอตรวจ', 'قيد المراجعة') },
        {
          value: 'approved',
          label: l('通过并写回', 'Approve and apply', 'อนุมัติและใช้', 'اعتماد وتطبيق'),
        },
        { value: 'rejected', label: l('退回', 'Reject', 'ไม่อนุมัติ', 'رفض') },
      ],
    },
    ...(['source', 'documentId', 'fieldKey', 'engine', 'submittedBy', 'reviewedBy'] as const).map(
      (name) => ({
        name,
        type: 'text' as const,
        admin: { ...readonly, position: 'sidebar' as const },
      }),
    ),
    { name: 'from', type: 'select', options: languages, required: true, admin: readonly },
    { name: 'to', type: 'select', options: languages, required: true, admin: readonly },
    { name: 'expectedVersion', type: 'text', virtual: true, admin: { hidden: true } },
    { name: 'pendingKey', type: 'text', unique: true, hidden: true },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        if (!req.user || req.user.collection !== 'users') throw new APIError('Login required', 401)
        const creating = operation === 'create'
        if (!creating && data.expectedVersion && data.expectedVersion !== originalDoc.updatedAt)
          throw new APIError('审核记录已更新 / Review changed', 409)
        if (!creating && originalDoc.status !== 'pending')
          throw new APIError('审核已结束 / Review closed', 409)
        const item = creating ? data : originalDoc
        const { source, documentId, fieldKey, from, to, original } = item
        const id = Number(documentId)
        const proposal = String(data.proposal ?? item.proposal ?? '').trim()
        const status = creating ? 'pending' : (data.status ?? 'pending')
        if (
          typeof source !== 'string' ||
          !Object.hasOwn(sources, source) ||
          !Number.isSafeInteger(id) ||
          id < 1 ||
          !isLocale(from) ||
          !isLocale(to) ||
          from === to ||
          typeof fieldKey !== 'string' ||
          structured.has(fieldKey) ||
          !filled(original) ||
          !filled(proposal)
        )
          throw new APIError('Invalid translation task', 400)
        const user = req.user.email
        const record = {
          source,
          documentId: String(id),
          fieldKey,
          from,
          to,
          original,
          proposal,
          status,
          note: data.note ?? item.note,
          engine: ['Chrome AI', 'Argos'].includes(item.engine) ? item.engine : 'Manual',
          submittedBy: creating ? user : item.submittedBy,
          reviewedBy: status === 'pending' ? null : user,
          summary: item.summary,
          pendingKey: status === 'pending' ? JSON.stringify([source, id, fieldKey, to]) : null,
        }
        if (status === 'rejected') return record
        const s = source as Source
        const src = await read(req, s, id, from)
        const dest = await read(req, s, id, to)
        const doc = entry(s, { en: src, zh: src, th: src, ar: src, [to]: dest })
        const row = doc.rows.find((r) => r.key === fieldKey)
        const cell = row?.cells[to]
        if (
          !cell ||
          row?.cells[from]?.text !== original ||
          filled(cell.text) ||
          Number(src.id) !== id
        )
          throw new APIError('原文或目标已变化，请退回并重新生成 / Content changed', 409)
        record.summary = [
          s,
          src.slug || src.route || src.model || '#' + id,
          fieldKey,
          from + ' → ' + to,
        ].join(' · ')
        if (status === 'approved') {
          const changes = patch(s, dest, [{ cell, value: proposal }])
          const opts = { req, overrideAccess: false, locale: to, depth: 0, data: changes }
          if (isGlobal(s)) await req.payload.updateGlobal({ ...opts, slug: s as GlobalSource })
          else if (s === 'pages')
            await req.payload.update({ ...opts, collection: 'pages', id, draft: true })
          else
            await req.payload.update({
              ...opts,
              collection: s as Exclude<CollectionSource, 'pages'>,
              id,
            })
        }
        return record
      },
    ],
  },
}
