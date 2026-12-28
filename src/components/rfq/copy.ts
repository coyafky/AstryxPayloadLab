import type { Locale } from '@/utilities/locales'

export type RfqCopy = {
  eyebrow: string
  heading: string
  intro: string
  backToLab: string
  productContext: string
  generalInquiry: string
  generalInquiryHint: string
  name: string
  company: string
  email: string
  phone: string
  country: string
  quantity: string
  quantityPlaceholder: string
  message: string
  messagePlaceholder: string
  submit: string
  submitting: string
  requiredNote: string
  errorRequired: string
  errorEmail: string
  errorMessage: string
  errorServer: string
  errorOffline: string
  successTitle: string
  successBody: string
  successAgain: string
  reference: string
}

export const rfqCopy: Record<Locale, RfqCopy> = {
  en: {
    eyebrow: 'Request for quotation',
    heading: 'Tell us what you need',
    intro:
      'Share your requirements and our team will get back to you. The product you selected is attached automatically.',
    backToLab: '← Back to Astryx Lab',
    productContext: 'Product of interest',
    generalInquiry: 'General inquiry',
    generalInquiryHint:
      'No specific product selected — our team will help you find the right match.',
    name: 'Your name',
    company: 'Company',
    email: 'Business email',
    phone: 'Phone / WhatsApp',
    country: 'Country / region',
    quantity: 'Estimated quantity',
    quantityPlaceholder: 'e.g. 500',
    message: 'Requirements',
    messagePlaceholder: 'Specifications, customization, delivery target, target price…',
    submit: 'Submit inquiry',
    submitting: 'Submitting…',
    requiredNote: 'Fields marked as required must be filled in.',
    errorRequired: 'Please fill in your name, email and requirements.',
    errorEmail: 'Please enter a valid email address.',
    errorMessage: 'Please describe your requirements (at least 10 characters).',
    errorServer: 'Something went wrong while submitting. Please try again.',
    errorOffline:
      'You are offline. Your draft is saved on this device — reconnect and submit again.',
    successTitle: 'Inquiry received',
    successBody: 'Thank you — our team will contact you shortly.',
    successAgain: 'Submit another inquiry',
    reference: 'Reference',
  },
  zh: {
    eyebrow: '询盘 / RFQ',
    heading: '告诉我们你的需求',
    intro: '填写需求后我们会尽快联系你；你选中的产品会自动带入询盘。',
    backToLab: '← 返回 Astryx 实验页',
    productContext: '意向产品',
    generalInquiry: '通用询盘',
    generalInquiryHint: '未选择具体产品——我们的团队会帮你匹配合适的型号。',
    name: '姓名',
    company: '公司名称',
    email: '工作邮箱',
    phone: '电话 / WhatsApp',
    country: '国家 / 地区',
    quantity: '预计采购数量',
    quantityPlaceholder: '例如 500',
    message: '需求描述',
    messagePlaceholder: '规格、定制要求、交期、目标价……',
    submit: '提交询盘',
    submitting: '提交中…',
    requiredNote: '带 * 的字段为必填。',
    errorRequired: '请填写姓名、邮箱和需求描述。',
    errorEmail: '请输入有效的邮箱地址。',
    errorMessage: '请描述你的需求（至少 10 个字符）。',
    errorServer: '提交失败，请稍后重试。',
    errorOffline: '当前网络不可用。内容已保存为草稿，恢复网络后再提交。',
    successTitle: '询盘已收到',
    successBody: '感谢你的询盘，我们的团队会尽快联系你。',
    successAgain: '再提交一条询盘',
    reference: '询盘编号',
  },
  th: {
    eyebrow: 'ขอใบเสนอราคา (RFQ)',
    heading: 'บอกความต้องการของคุณให้เราทราบ',
    intro: 'กรอกรายละเอียดความต้องการ ทีมงานจะติดต่อกลับโดยเร็ว ผลิตภัณฑ์ที่คุณเลือกจะถูกแนบไปกับคำขอโดยอัตโนมัติ',
    backToLab: '← กลับไปหน้า Astryx Lab',
    productContext: 'ผลิตภัณฑ์ที่สนใจ',
    generalInquiry: 'สอบถามทั่วไป',
    generalInquiryHint: 'ยังไม่ได้เลือกผลิตภัณฑ์เฉพาะ — ทีมงานจะช่วยแนะนำรุ่นที่เหมาะสม',
    name: 'ชื่อของคุณ',
    company: 'บริษัท',
    email: 'อีเมลธุรกิจ',
    phone: 'โทรศัพท์ / WhatsApp',
    country: 'ประเทศ / ภูมิภาค',
    quantity: 'จำนวนโดยประมาณ',
    quantityPlaceholder: 'เช่น 500',
    message: 'รายละเอียดความต้องการ',
    messagePlaceholder: 'ข้อมูลจำเพาะ การปรับแต่ง กำหนดส่ง ราคาเป้าหมาย…',
    submit: 'ส่งคำขอ',
    submitting: 'กำลังส่ง…',
    requiredNote: 'ช่องที่มีเครื่องหมาย * จำเป็นต้องกรอก',
    errorRequired: 'กรุณากรอกชื่อ อีเมล และรายละเอียดความต้องการ',
    errorEmail: 'กรุณากรอกอีเมลให้ถูกต้อง',
    errorMessage: 'กรุณาอธิบายความต้องการ (อย่างน้อย 10 ตัวอักษร)',
    errorServer: 'ส่งไม่สำเร็จ กรุณาลองใหม่อีกครั้ง',
    errorOffline: 'ไม่มีการเชื่อมต่อ ข้อมูลถูกบันทึกร่างไว้แล้ว กรุณาลองใหม่เมื่อออนไลน์',
    successTitle: 'ได้รับคำขอแล้ว',
    successBody: 'ขอบคุณ ทีมงานจะติดต่อคุณโดยเร็วที่สุด',
    successAgain: 'ส่งคำขออีกครั้ง',
    reference: 'เลขอ้างอิง',
  },
  ar: {
    eyebrow: 'طلب عرض سعر (RFQ)',
    heading: 'أخبرنا بمتطلباتك',
    intro: 'شاركنا متطلباتك وسيتواصل معك فريقنا قريبًا. سيتم إرفاق المنتج الذي اخترته تلقائيًا.',
    backToLab: '← العودة إلى مختبر Astryx',
    productContext: 'المنتج المطلوب',
    generalInquiry: 'استفسار عام',
    generalInquiryHint: 'لم يتم اختيار منتج محدد — سيساعدك فريقنا في إيجاد المنتج المناسب.',
    name: 'الاسم',
    company: 'الشركة',
    email: 'بريد العمل الإلكتروني',
    phone: 'الهاتف / واتساب',
    country: 'الدولة / المنطقة',
    quantity: 'الكمية المتوقعة',
    quantityPlaceholder: 'مثال 500',
    message: 'المتطلبات',
    messagePlaceholder: 'المواصفات، التخصيص، موعد التسليم، السعر المستهدف…',
    submit: 'إرسال الطلب',
    submitting: 'جارٍ الإرسال…',
    requiredNote: 'الحقول التي تحمل علامة * مطلوبة.',
    errorRequired: 'يرجى إدخال الاسم والبريد الإلكتروني والمتطلبات.',
    errorEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
    errorMessage: 'يرجى وصف متطلباتك (10 أحرف على الأقل).',
    errorServer: 'حدث خطأ أثناء الإرسال. يرجى المحاولة مرة أخرى.',
    errorOffline: 'لا يوجد اتصال. تم حفظ المحتوى كمسودة، أعد المحاولة بعد عودة الاتصال.',
    successTitle: 'تم استلام طلبك',
    successBody: 'شكرًا لك — سيتواصل معك فريقنا قريبًا.',
    successAgain: 'إرسال طلب آخر',
    reference: 'الرقم المرجعي',
  },
}
