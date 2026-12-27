'use client'
import Link from 'next/link'
import { useTranslation } from '@payloadcms/ui'
import { Languages } from 'lucide-react'
import { labels, uiLocale } from './labels'

export default function TranslationNav() {
  const { i18n } = useTranslation()
  return (
    <Link href="/admin/translations" className="translation-nav">
      <Languages size="1.2em" aria-hidden />
      {labels.title[uiLocale(i18n.language)]}
    </Link>
  )
}
