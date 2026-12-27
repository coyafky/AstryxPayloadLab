'use client'
import Link from 'next/link'
import { useTranslation } from '@payloadcms/ui'
import { Route } from 'lucide-react'
import { uiLocale } from '../translations/labels'
import { title as titles } from './Timeline'
export default function JourneysNav() {
  const { i18n } = useTranslation()
  return (
    <Link href="/admin/journeys" className="translation-nav">
      <Route size="1.2em" aria-hidden />
      {titles[uiLocale(i18n.language)]}
    </Link>
  )
}
