// Payload resolves these labels using the administrator's UI language, independently of content locale.
export function adminLabel(zh: string, en: string, th: string, ar: string) {
  return { zh, en, th, ar }
}
export function collectionLabels(
  zh: string,
  en: string,
  th: string,
  ar: string,
  plural: string,
  arPlural = ar,
) {
  return { singular: adminLabel(zh, en, th, ar), plural: adminLabel(zh, plural, th, arPlural) }
}
export const siteGroup = adminLabel(
  '全局组件',
  'Site components',
  'องค์ประกอบเว็บไซต์',
  'مكونات الموقع',
)
