'use client'
import { useTranslation } from '@payloadcms/ui'
import { adminLabel } from '@/utilities/adminLabels'

const greeting = adminLabel(
  '登录管理后台，编辑网站内容并跟进询盘。',
  'Sign in to manage site content and follow up on inquiries.',
  'เข้าสู่ระบบเพื่อจัดการเนื้อหาเว็บไซต์และติดตามคำขอราคา',
  'سجّل الدخول لإدارة محتوى الموقع ومتابعة طلبات عروض الأسعار.',
)

export default function BeforeLogin() {
  const { i18n } = useTranslation()
  return <p>{greeting[i18n.language as keyof typeof greeting] ?? greeting.zh}</p>
}
