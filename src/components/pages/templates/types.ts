import type { Page } from '@/payload-types'
import type { Locale } from '@/utilities/locales'

export type TemplateProps = {
  page: Pick<Page, 'title' | 'hero' | 'layout' | 'template'>
  locale: Locale
}
