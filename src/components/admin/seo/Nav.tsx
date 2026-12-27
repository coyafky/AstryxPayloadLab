'use client'
import Link from 'next/link'
import { useTranslation } from '@payloadcms/ui'
import { SearchCheck } from 'lucide-react'
import { uiLocale } from '../translations/labels'
export const titles = { zh: 'SEO 管理中心', en: 'SEO center', th: 'ศูนย์ SEO', ar: 'مركز SEO' }
export default function SeoNav() {
  const { i18n } = useTranslation()
  return (
    <Link href="/admin/seo" className="translation-nav">
      <SearchCheck size="1.2em" aria-hidden />
      {titles[uiLocale(i18n.language)]}
    </Link>
  )
}
