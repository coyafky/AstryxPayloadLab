// The redirects plugin ships no zh, th or ar dictionary in Payload 3.97.
export const adminTranslations = {
  en: { general: { language: 'Interface language', locale: 'Content locale' } },
  zh: {
    general: {
      language: '界面语言',
      locale: '内容语言',
      locales: '内容语言',
      allLocales: '全部内容语言',
    },
    localization: {
      copyToLocale: '复制到其他内容语言',
      selectLocaleToCopy: '选择要复制的内容语言',
    },
    'plugin-redirects': {
      customUrl: '自定义网址',
      documentToRedirect: '目标文档',
      fromUrl: '来源网址',
      internalLink: '内部链接',
      redirectType: '重定向类型',
      toUrlType: '目标网址类型',
    },
  },
  th: {
    general: { collections: 'คอลเลกชัน', language: 'ภาษาของระบบ', locale: 'ภาษาเนื้อหา' },
    'plugin-redirects': {
      customUrl: 'URL ที่กำหนดเอง',
      documentToRedirect: 'เอกสารปลายทาง',
      fromUrl: 'URL ต้นทาง',
      internalLink: 'ลิงก์ภายใน',
      redirectType: 'ประเภทการเปลี่ยนเส้นทาง',
      toUrlType: 'ประเภท URL ปลายทาง',
    },
  },
  ar: {
    general: { language: 'لغة الواجهة', locale: 'لغة المحتوى' },
    'plugin-redirects': {
      customUrl: 'رابط مخصص',
      documentToRedirect: 'المستند المستهدف',
      fromUrl: 'الرابط الأصلي',
      internalLink: 'رابط داخلي',
      redirectType: 'نوع إعادة التوجيه',
      toUrlType: 'نوع رابط الوجهة',
    },
  },
}
