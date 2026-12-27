import PageTemplate, { generateMetadata } from './[slug]/page'

import { locales } from '@/utilities/locales'

export default PageTemplate

export { generateMetadata }

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}
