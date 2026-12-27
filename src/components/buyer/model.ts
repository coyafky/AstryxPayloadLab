import type { Campaign } from '@/payload-types'
import type { Locale } from '@/utilities/locales'

export function matches(
  c: Campaign,
  locale: Locale,
  path: string,
  params: URLSearchParams,
  now: number,
) {
  const same = (key: string, value?: string | null) =>
    !value?.trim() ||
    params
      .get('utm_' + key)
      ?.trim()
      .toLowerCase() === value.trim().toLowerCase()
  return Boolean(
    c.enabled &&
    c.source.trim() &&
    c.headline?.trim() &&
    (!c.startsAt || Date.parse(c.startsAt) <= now) &&
    (!c.endsAt || Date.parse(c.endsAt) > now) &&
    (!c.languages?.length || c.languages.includes(locale)) &&
    (!c.targetPath || c.targetPath.trim() === path) &&
    same('source', c.source) &&
    same('medium', c.medium) &&
    same('campaign', c.campaign),
  )
}
export function recentIds(values: unknown, id?: number) {
  const ids = Array.isArray(values) ? values.filter((n) => Number.isSafeInteger(n) && n > 0) : []
  return [...new Set<number>(id ? [id, ...ids] : ids)].slice(0, 13)
}
export const copy = {
  en: {
    recent: 'Recently viewed',
    clear: 'Clear list',
    quick: 'Quick view',
    download: 'Product catalog',
    intro:
      'Enter your email to download the PDF. We record this request separately from quote requests.',
    email: 'Business email',
    company: 'Company',
    get: 'Download PDF',
    error: 'Check your email address or try again later.',
    success: 'Your download has started.',
  },
  zh: {
    recent: '最近浏览',
    clear: '清空列表',
    quick: '快速预览',
    download: '产品目录',
    intro: '填写邮箱后即可下载 PDF。我们会保存下载申请，不会自动发起询盘。',
    email: '工作邮箱',
    company: '公司名称',
    get: '下载 PDF',
    error: '请检查邮箱或稍后重试。',
    success: '已开始下载。',
  },
  th: {
    recent: 'ดูล่าสุด',
    clear: 'ล้างรายการ',
    quick: 'ดูด่วน',
    download: 'แคตตาล็อกสินค้า',
    intro: 'กรอกอีเมลเพื่อดาวน์โหลด PDF เราจะบันทึกคำขอดาวน์โหลดแยกจากคำขอราคา',
    email: 'อีเมลธุรกิจ',
    company: 'บริษัท',
    get: 'ดาวน์โหลด PDF',
    error: 'ตรวจสอบอีเมลหรือลองใหม่อีกครั้ง',
    success: 'เริ่มดาวน์โหลดแล้ว',
  },
  ar: {
    recent: 'شاهدت مؤخرًا',
    clear: 'مسح القائمة',
    quick: 'عرض سريع',
    download: 'كتالوج المنتجات',
    intro: 'أدخل بريدك لتنزيل الملف. يُحفظ طلب التنزيل بشكل مستقل عن طلبات الأسعار.',
    email: 'البريد الإلكتروني للعمل',
    company: 'الشركة',
    get: 'تنزيل PDF',
    error: 'تحقق من بريدك أو حاول لاحقًا.',
    success: 'بدأ التنزيل.',
  },
}
