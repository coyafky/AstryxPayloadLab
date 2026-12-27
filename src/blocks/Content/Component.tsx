import { VStack } from '@astryxdesign/core/Layout'
import type { ContentBlock as Props } from '@/payload-types'
import { PageAction, PageText } from '@/components/pages/PageContent'
import type { Locale } from '@/utilities/locales'

const widths = {
  full: 'md:col-span-12',
  half: 'md:col-span-6',
  oneThird: 'md:col-span-4',
  twoThirds: 'md:col-span-8',
}

export function ColumnContent({
  column,
  locale,
}: {
  column: NonNullable<Props['columns']>[number]
  locale: Locale
}) {
  return (
    <>
      <PageText data={column.richText} locale={locale} />
      {column.enableLink && column.link && <PageAction link={column.link} locale={locale} />}
    </>
  )
}

export function ContentBlock({ columns, locale }: Props & { locale: Locale }) {
  return (
    <section className="grid grid-cols-1 gap-8 md:grid-cols-12">
      {columns?.map((column, index) => (
        <VStack
          key={column.id ?? index}
          gap={4}
          hAlign="start"
          className={widths[column.size ?? 'full']}
        >
          <ColumnContent column={column} locale={locale} />
        </VStack>
      ))}
    </section>
  )
}
