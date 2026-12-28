import { skuSummary } from '@/domain/procurement/wheelSku'
import type { FloatingTool } from '@/payload-types'
import { isLocale, type Locale } from '@/utilities/locales'

export type Tool = NonNullable<FloatingTool['tools']>[number]
export type ProductContext = {
  sku?: import('@/domain/procurement/wheelSku').WheelSku
  id: number | string
  name: string
  model?: string | null
  moq?: number
  quantity: number
}
export const copy = {
  zh: {
    title: '联系销售',
    whatsapp: 'WhatsApp 聊天',
    email: '邮件联系',
    qrCode: '扫码联系',
    quickQuote: '快速询价',
    backToTop: '返回顶部',
    customLink: '打开链接',
    close: '关闭',
    collapse: '收起工具栏',
    copy: '复制邮箱',
    copied: '已复制',
    send: '撰写邮件',
    open: '打开链接',
    scan: '用手机扫描二维码',
    hello: '您好，我想了解产品报价。',
    qty: '数量',
    failed: '请手动复制邮箱',
    long: '链接过长，请直接打开链接',
  },
  en: {
    title: 'Contact sales',
    whatsapp: 'Chat on WhatsApp',
    email: 'Email sales',
    qrCode: 'Scan QR code',
    quickQuote: 'Quick quote',
    backToTop: 'Back to top',
    customLink: 'Open link',
    close: 'Close',
    collapse: 'Collapse toolbar',
    copy: 'Copy email',
    copied: 'Copied',
    send: 'Write email',
    open: 'Open link',
    scan: 'Scan with your phone',
    hello: 'Hello, I would like a quote.',
    qty: 'Quantity',
    failed: 'Please copy the address manually',
    long: 'Link too long. Open the link directly.',
  },
  th: {
    title: 'ติดต่อฝ่ายขาย',
    whatsapp: 'แชททาง WhatsApp',
    email: 'ส่งอีเมล',
    qrCode: 'สแกน QR',
    quickQuote: 'ขอใบเสนอราคา',
    backToTop: 'กลับด้านบน',
    customLink: 'เปิดลิงก์',
    close: 'ปิด',
    collapse: 'ย่อแถบเครื่องมือ',
    copy: 'คัดลอกอีเมล',
    copied: 'คัดลอกแล้ว',
    send: 'เขียนอีเมล',
    open: 'เปิดลิงก์',
    scan: 'สแกนด้วยโทรศัพท์',
    hello: 'สวัสดี ขอใบเสนอราคาสินค้า',
    qty: 'จำนวน',
    failed: 'กรุณาคัดลอกที่อยู่ด้วยตนเอง',
    long: 'ลิงก์ยาวเกินไป โปรดเปิดลิงก์โดยตรง',
  },
  ar: {
    title: 'تواصل مع المبيعات',
    whatsapp: 'محادثة واتساب',
    email: 'البريد الإلكتروني',
    qrCode: 'مسح رمز QR',
    quickQuote: 'طلب عرض سعر',
    backToTop: 'أعلى الصفحة',
    customLink: 'فتح الرابط',
    close: 'إغلاق',
    collapse: 'طي شريط الأدوات',
    copy: 'نسخ البريد',
    copied: 'تم النسخ',
    send: 'كتابة رسالة',
    open: 'فتح الرابط',
    scan: 'امسح الرمز بهاتفك',
    hello: 'مرحبًا، أود طلب عرض سعر.',
    qty: 'الكمية',
    failed: 'انسخ العنوان يدويًا',
    long: 'الرابط طويل، افتحه مباشرة',
  },
}

export function route(pathname: string) {
  const parts = pathname.split('/').filter(Boolean)
  if (isLocale(parts[0])) parts.shift()
  return '/' + parts.join('/')
}

export function visible(config: FloatingTool, path: string, mobile: boolean) {
  if (!config.enabled || !(mobile ? config.mobile : config.desktop)) return false
  if (!config.scope || config.scope === 'all') return true
  const match = config.paths?.split(/\r?\n/).some((line) => {
    const pattern = line.trim()
    if (!pattern) return false
    return pattern.endsWith('/*') ? path.startsWith(pattern.slice(0, -1)) : route(pattern) === path
  })
  return config.scope === 'include' ? !!match : !match
}

export function chatLink(
  phone: string,
  locale: Locale,
  url: string,
  product: ProductContext | null,
  template?: string | null,
) {
  const digits = phone.replace(/\D/g, '')
  if (!/^[1-9]\d{6,14}$/.test(digits)) return ''
  const t = copy[locale]
  const values: Record<string, string> = {
    url,
    product: product?.name || '',
    model: product?.model || '',
    quantity: product ? String(product.quantity) : '',
  }
  const text = template?.trim()
    ? template.replace(/\{(product|model|quantity|url)\}/g, (_, key: string) => values[key])
    : [t.hello, product?.name, product?.model, product && t.qty + ' · ' + product.quantity, url]
        .filter(Boolean)
        .join('\n')
  return (
    'https://wa.me/' +
    digits +
    '?text=' +
    encodeURIComponent(
      product?.sku
        ? [
            text,
            product.sku.code,
            skuSummary(product.sku, locale),
            template && t.qty + ' · ' + product.quantity,
          ]
            .filter(Boolean)
            .join('\n')
        : text,
    )
  )
}
