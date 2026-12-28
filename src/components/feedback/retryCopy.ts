import type { Locale } from '@/utilities/locales'

export const retryCopy: Record<
  Locale,
  { title: string; body: string; retry: string; home: string }
> = {
  zh: {
    title: '这个模块暂时加载失败',
    body: '其他内容不受影响。可以只重新加载这一块，或返回首页继续浏览。',
    retry: '重新加载',
    home: '返回首页',
  },
  en: {
    title: 'This section failed to load',
    body: 'The rest of the site is still available. Reload just this section, or return home.',
    retry: 'Reload section',
    home: 'Back to home',
  },
  th: {
    title: 'โหลดส่วนนี้ไม่สำเร็จ',
    body: 'ส่วนอื่นยังใช้งานได้ ลองโหลดเฉพาะส่วนนี้ใหม่ หรือกลับหน้าแรก',
    retry: 'โหลดใหม่',
    home: 'กลับหน้าแรก',
  },
  ar: {
    title: 'تعذر تحميل هذا القسم',
    body: 'بقية الموقع تعمل. أعد تحميل هذا القسم فقط أو عد إلى الصفحة الرئيسية.',
    retry: 'إعادة التحميل',
    home: 'العودة للرئيسية',
  },
}
