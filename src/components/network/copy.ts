import type { Locale } from '@/utilities/locales'

export const networkCopy: Record<Locale, { offline: string; restored: string }> = {
  zh: {
    offline: '网络已断开。已填写的内容会保存在本机，恢复联网后再提交。',
    restored: '网络已恢复。',
  },
  en: {
    offline: 'You are offline. Your draft is kept on this device until you reconnect.',
    restored: 'Back online.',
  },
  th: {
    offline: 'ขาดการเชื่อมต่อ ข้อมูลที่กรอกจะถูกเก็บไว้ในอุปกรณ์จนกว่าจะกลับมาออนไลน์',
    restored: 'กลับมาออนไลน์แล้ว',
  },
  ar: {
    offline: 'انقطع الاتصال. سيتم حفظ ما كتبته على هذا الجهاز حتى عودة الاتصال.',
    restored: 'عاد الاتصال بالإنترنت.',
  },
}
