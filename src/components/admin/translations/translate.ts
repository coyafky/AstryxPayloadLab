import type { Locale } from '@/utilities/locales'
import { filled, structured, type Entry } from './data'

export function candidates(doc: Entry, from: Locale, to: Locale) {
  if (from === to) return []
  return doc.rows.filter(
    (row) =>
      !structured.has(row.key) &&
      filled(row.cells[from]?.text) &&
      row.cells[to] &&
      !filled(row.cells[to]?.text),
  )
}

type Options = { sourceLanguage: Locale; targetLanguage: Locale }
type LocalTranslator = {
  translate: (text: string, options: { signal: AbortSignal }) => Promise<string>
  destroy: () => void
}
type BrowserAI = {
  create: (
    opts: Options & {
      signal: AbortSignal
      monitor: (m: {
        addEventListener: (key: string, fn: (event: { loaded: number }) => void) => void
      }) => void
    },
  ) => Promise<LocalTranslator>
}
export function localEngine() {
  return (window as Window & { Translator?: BrowserAI }).Translator
}

export function warnings(original: string, proposal: string) {
  const tokens = (s: string) =>
    s.match(/https?:\/\/[^\s]+|[\w.+-]+@[\w.-]+|\{[^{}]+\}|\b[A-Z]{2,}[\d-]*\b|\d+(?:[.,]\d+)?/g) ||
    []
  const remaining: string[] = tokens(proposal)
  return tokens(original).filter((token) => {
    const i = remaining.indexOf(token)
    if (i === -1) return true
    remaining.splice(i, 1)
    return false
  })
}

// Editorial hints, never automatic substitutions in a buyer-facing translation.
const terms = [
  { en: 'forged wheel', zh: '锻造轮毂', th: 'ล้อฟอร์จ', ar: 'جنط مطروق' },
  { en: 'alloy wheel', zh: '铝合金轮毂', th: 'ล้อแม็ก', ar: 'جنط ألمنيوم' },
  { en: 'flow formed', zh: '旋压', th: 'โฟลว์ฟอร์มมิ่ง', ar: 'التشكيل بالتدفق' },
  { en: 'request a quote', zh: '询价', th: 'ขอใบเสนอราคา', ar: 'طلب عرض سعر' },
  { en: 'lead time', zh: '交期', th: 'ระยะเวลาส่งมอบ', ar: 'مدة التوريد' },
  { en: 'minimum order quantity', zh: '最小起订量', th: 'ปริมาณสั่งซื้อขั้นต่ำ', ar: 'الحد الأدنى للطلب' },
  { en: 'center cap', zh: '中心盖', th: 'ฝาครอบดุมล้อ', ar: 'غطاء مركز الجنط' },
]
export function glossary(text: string, from: Locale, to: Locale) {
  const normalized = text.toLowerCase().replaceAll('-', ' ')
  return terms
    .filter((term) => normalized.includes(term[from]))
    .map((term) => term[from] + ' → ' + term[to])
}
