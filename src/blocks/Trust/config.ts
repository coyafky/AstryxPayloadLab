import type { Block, Field } from 'payload'
import { adminLabel } from '@/utilities/adminLabels'

const text = (name: string, label: string, required = false, long = false): Field =>
  long
    ? { name, label, type: 'textarea', localized: true, required }
    : { name, label, type: 'text', localized: true, required }
const file = (label: string, kind: 'image' | 'video' | 'document', required = true): Field => ({
  name: 'file',
  type: 'upload',
  relationTo: 'media',
  label,
  required,
  filterOptions: {
    mimeType: {
      in:
        kind === 'video'
          ? ['video/mp4', 'video/webm']
          : kind === 'image'
            ? ['image/jpeg', 'image/webp', 'image/png', 'image/avif']
            : ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    },
  },
  admin: { description: 'Media 为公开资源。仅上传获准公开、已脱敏的材料。' },
})
const products = (): Field => ({
  name: 'products',
  label: '适用产品',
  type: 'relationship',
  relationTo: 'products',
  hasMany: true,
})
const detail = () => text('detail', '说明', false, true)
function block(
  slug: string,
  labels: [string, string, string, string],
  fields: Field[],
  name = '名称',
): Block {
  const label = adminLabel(...labels)
  return {
    slug,
    interfaceName: slug[0].toUpperCase() + slug.slice(1) + 'Block',
    labels: { singular: label, plural: label },
    fields: [
      text('heading', '区块标题', true),
      text('intro', '引言', false, true),
      {
        name: 'items',
        label: '条目',
        type: 'array',
        minRows: 1,
        required: true,
        fields: [text('title', name, true), ...fields],
      },
    ],
  }
}
export const trustBlocks: Block[] = [
  block(
    'certificationGallery',
    ['认证证书展示墙', 'Certification gallery', 'ใบรับรอง', 'الشهادات'],
    [
      text('issuer', '持证主体及签发机构', true),
      { name: 'reference', type: 'text', label: '证书编号' },
      { name: 'expiry', type: 'date', label: '有效期至（含当日，UTC）' },
      {
        name: 'verify',
        label: '公开核验链接（HTTPS）',
        type: 'text',
        validate: (v: string | null | undefined) => {
          if (!v) return true
          try {
            const u = new URL(v)
            if (u.protocol === 'https:' && !u.username && !u.password) return true
          } catch {}
          return '请填写有效的 HTTPS 核验网址'
        },
      },
      file('证书预览', 'document'),
      products(),
      detail(),
    ],
  ),
  block(
    'factoryGallery',
    ['工厂实景图库', 'Factory gallery', 'ภาพโรงงาน', 'معرض المصنع'],
    [file('照片', 'image'), detail()],
    '场景',
  ),
  block(
    'manufacturingProcess',
    ['生产流程时间轴', 'Manufacturing process', 'กระบวนการผลิต', 'مراحل الإنتاج'],
    [
      text('detail', '工序内容', true, true),
      file('工序图（全部步骤配图后启用滚动展示）', 'image', false),
    ],
    '工序',
  ),
  block(
    'qualityControl',
    ['质量检测展示', 'Quality control', 'การควบคุมคุณภาพ', 'ضبط الجودة'],
    [
      text('standard', '标准或依据', true),
      detail(),
      file('公开检测报告', 'document', false),
      products(),
    ],
    '检测项目',
  ),
  block(
    'shipmentShowcase',
    ['出货案例', 'Shipment showcase', 'การจัดส่ง', 'نماذج الشحن'],
    [
      text('market', '目的地', true),
      { name: 'shipped', label: '出货日期', type: 'date' },
      file('包装或装柜照片', 'image', false),
      detail(),
      products(),
    ],
  ),
  block(
    'caseStudies',
    ['客户案例', 'Case studies', 'กรณีศึกษา', 'دراسات الحالة'],
    [
      text('market', '市场', true),
      text('need', '采购需求', true, true),
      text('solution', '解决方案', true, true),
      text('result', '结果', false, true),
      products(),
    ],
  ),
  block(
    'videoModal',
    ['视频弹窗', 'Video modal', 'วิดีโอ', 'عرض الفيديو'],
    [
      file('视频', 'video'),
      {
        name: 'poster',
        type: 'upload',
        relationTo: 'media',
        label: '封面',
        filterOptions: { mimeType: { like: 'image/' } },
      },
      detail(),
    ],
  ),
  block(
    'faqAccordion',
    ['常见问题手风琴', 'FAQ accordion', 'คำถามที่พบบ่อย', 'الأسئلة الشائعة'],
    [text('answer', '答案', true, true)],
    '问题',
  ),
  block(
    'tradeAssurance',
    ['贸易保障说明', 'Trade assurance', 'เงื่อนไขการค้า', 'ضمانات التجارة'],
    [text('detail', '具体条款及适用条件', true, true)],
    '条款',
  ),
  block(
    'documentLibrary',
    ['文件下载中心', 'Document library', 'คลังเอกสาร', 'مكتبة الملفات'],
    [text('category', '文件类别', true), file('公开文件', 'document'), detail(), products()],
  ),
]
