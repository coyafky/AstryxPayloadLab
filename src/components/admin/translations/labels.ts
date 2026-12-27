import { adminLabel as l } from '@/utilities/adminLabels'
import type { Locale } from '@/utilities/locales'
export const labels = {
  title: l('翻译管理中心', 'Translation center', 'ศูนย์จัดการคำแปล', 'مركز الترجمة'),
  help: l(
    '四种语言并排核对。空白处不显示英文回退，已填写仅表示有内容。',
    'Compare original values without fallback. Filled fields are not necessarily reviewed.',
    'เปรียบเทียบข้อมูลจริงโดยไม่ใช้ภาษาสำรอง ช่องที่กรอกแล้วอาจยังไม่ได้ตรวจสอบ',
    'قارن النصوص الأصلية دون لغة بديلة. وجود النص لا يعني أنه تمت مراجعته.',
  ),
  missing: l('缺译', 'Missing', 'ยังไม่แปล', 'ناقص'),
  filled: l('已填', 'Filled', 'กรอกแล้ว', 'مكتمل'),
  blank: l('各语言均空', 'Empty in all languages', 'ว่างทุกภาษา', 'فارغ بكل اللغات'),
  any: l('不限语言', 'Any language', 'ทุกภาษา', 'كل اللغات'),
  gaps: l('仅看缺译', 'Missing only', 'เฉพาะที่ยังไม่แปล', 'الناقص فقط'),
  search: l(
    '搜索名称、编号或译文',
    'Search name, ID or text',
    'ค้นหาชื่อ รหัส หรือข้อความ',
    'البحث بالاسم أو المعرف أو النص',
  ),
  field: l('字段', 'Field', 'ช่องข้อมูล', 'الحقل'),
  open: l('原生编辑', 'Open editor', 'เปิดตัวแก้ไข', 'فتح المحرر'),
  edit: l('对照编辑', 'Edit translations', 'แก้ไขคำแปล', 'تحرير الترجمات'),
  back: l('返回列表', 'Back to list', 'กลับไปยังรายการ', 'العودة للقائمة'),
  save: l('保存修改', 'Save changes', 'บันทึก', 'حفظ التغييرات'),
  draft: l('保存为草稿', 'Save draft', 'บันทึกฉบับร่าง', 'حفظ مسودة'),
  draftHelp: l(
    '读取最新版本。保存只创建草稿，请在原生编辑器发布。首屏和布局为共享字段。',
    'Latest version. Save as draft and publish in the native editor. Hero and layout are shared.',
    'บันทึกเป็นฉบับร่างและเผยแพร่ในตัวแก้ไข ส่วนหัวและเลย์เอาต์ใช้ร่วมกัน',
    'تُحفظ التغييرات كمسودة. انشر من المحرر. التخطيط والمقدمة مشتركان.',
  ),
  live: l(
    '保存后直接生效。只写入改动的语言和字段。',
    'Changes go live on save. Only edited translations are written.',
    'การเปลี่ยนแปลงมีผลทันทีเมื่อบันทึก',
    'تسري التغييرات عند الحفظ. تُحفظ الترجمات المعدلة فقط.',
  ),
  dirty: l('处修改', 'changes', 'รายการที่แก้ไข', 'تغييرات'),
  discard: l('放弃修改', 'Discard changes', 'ยกเลิกการแก้ไข', 'تجاهل التغييرات'),
  confirm: l(
    '还有未保存的修改，确定放弃吗？',
    'Discard unsaved changes?',
    'ต้องการยกเลิกการแก้ไขหรือไม่',
    'تجاهل التغييرات غير المحفوظة؟',
  ),
  saved: l('已保存', 'Saved', 'บันทึกแล้ว', 'تم الحفظ'),
  conflict: l(
    '内容已更新，请先复制未保存的译文，再刷新页面。',
    'Content changed. Copy your edits before reloading.',
    'ข้อมูลเปลี่ยน โปรดคัดลอกงานก่อนโหลดใหม่',
    'تغير المحتوى. انسخ تعديلاتك قبل إعادة التحميل.',
  ),
  error: l(
    '操作失败，请检查登录状态和字段内容。',
    'Check your session and field values.',
    'ตรวจสอบการเข้าสู่ระบบและข้อมูล',
    'تحقق من تسجيل الدخول والقيم.',
  ),
  loading: l('读取中…', 'Loading…', 'กำลังโหลด…', 'جارٍ التحميل…'),
  retry: l('重新加载', 'Reload', 'โหลดใหม่', 'إعادة التحميل'),
  empty: l('没有符合条件的内容', 'No matching content', 'ไม่พบข้อมูล', 'لا توجد نتائج'),
  json: l(
    '请输入有效的 JSON 数组',
    'Enter a valid JSON array',
    'กรอกอาร์เรย์ JSON ที่ถูกต้อง',
    'أدخل مصفوفة JSON صالحة',
  ),
  structure: l(
    '请在原生编辑器添加该行',
    'Add this row in the native editor',
    'เพิ่มแถวในตัวแก้ไข',
    'أضف هذا الصف في المحرر',
  ),
}
export const sources = {
  pages: l('页面', 'Pages', 'หน้าเว็บ', 'الصفحات'),
  products: l('产品', 'Products', 'สินค้า', 'المنتجات'),
  'product-categories': l('产品品类', 'Product categories', 'หมวดหมู่สินค้า', 'فئات المنتجات'),
  'page-meta': l('页面元数据', 'Page metadata', 'ข้อมูลเมตา', 'بيانات الصفحة'),
  'site-settings': l('站点设置', 'Site settings', 'การตั้งค่าเว็บไซต์', 'إعدادات الموقع'),
  header: l('页头', 'Header', 'ส่วนหัว', 'رأس الصفحة'),
  footer: l('页脚', 'Footer', 'ส่วนท้าย', 'تذييل الصفحة'),
  'buyer-tools': l('采购组件', 'Buyer tools', 'เครื่องมือผู้ซื้อ', 'أدوات المشترين'),
  campaigns: l('推广活动', 'Campaigns', 'แคมเปญ', 'الحملات'),
  'floating-tools': l('悬浮工具栏', 'Floating tools', 'แถบเครื่องมือลอย', 'شريط الأدوات العائم'),
}
export type Source = keyof typeof sources
export function uiLocale(language: string): Locale {
  return language === 'zh' || language === 'ar' || language === 'th' ? language : 'en'
}
