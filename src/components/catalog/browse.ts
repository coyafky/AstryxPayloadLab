export const batch = 4
export const browseCopy = {
  zh: [
    '网格',
    '列表',
    '每行数量',
    '加载更多',
    '自动加载',
    '关闭',
    '返回筛选结果',
    '查看结果',
    '暂时没有浏览记录。允许记录后，查看详情或快速预览的产品会出现在这里。',
    '显示方式',
    '手动加载',
    '已显示全部',
  ],
  en: [
    'Grid',
    'List',
    'Columns',
    'Load more',
    'Auto load',
    'Close',
    'Back to results',
    'View results',
    'No history yet. With your consent, products you open or preview will appear here.',
    'View',
    'Manual load',
    'All products shown',
  ],
  th: [
    'ตาราง',
    'รายการ',
    'จำนวนคอลัมน์',
    'โหลดเพิ่ม',
    'โหลดอัตโนมัติ',
    'ปิด',
    'กลับไปยังผลลัพธ์',
    'ดูผลลัพธ์',
    'ยังไม่มีประวัติ เมื่ออนุญาตแล้ว สินค้าที่เปิดดูหรือดูด่วนจะแสดงที่นี่',
    'มุมมอง',
    'โหลดเอง',
    'แสดงครบแล้ว',
  ],
  ar: [
    'شبكة',
    'قائمة',
    'عدد الأعمدة',
    'عرض المزيد',
    'تحميل تلقائي',
    'إغلاق',
    'العودة إلى النتائج',
    'عرض النتائج',
    'لا يوجد سجل حتى الآن. بعد الموافقة، ستظهر هنا المنتجات التي تفتحها أو تعاينها.',
    'العرض',
    'تحميل يدوي',
    'تم عرض الكل',
  ],
}
export function highlightParts(text: string, tokens: string[]) {
  const words = [...new Set(tokens.filter(Boolean))].sort((a, b) => b.length - a.length)
  if (!words.length) return [text]
  const escaped = words.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return text.split(new RegExp('(' + escaped.join('|') + ')', 'ig'))
}
