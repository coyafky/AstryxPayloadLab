import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Heading } from '@astryxdesign/core/Text'
import { PageAction, PageMedia, PageText } from '@/components/pages/PageContent'
import type { Page } from '@/payload-types'
import type { Locale } from '@/utilities/locales'

export function RenderHero({
  type,
  richText,
  links,
  media,
  locale,
  title,
  align = 'center',
}: Page['hero'] & {
  locale: Locale
  title: string
  align?: 'start' | 'center'
}) {
  if (!type || type === 'none') return null
  const image = <PageMedia media={media} locale={locale} priority />
  return (
    <VStack gap={6}>
      {type === 'highImpact' && image}
      <VStack as="header" gap={6} hAlign={align}>
        {richText ? (
          <PageText data={richText} locale={locale} lead align={align} />
        ) : (
          <Heading level={1} type="display-2" justify={align}>
            {title}
          </Heading>
        )}
        {!!links?.length && (
          <HStack gap={3} wrap="wrap" hAlign={align}>
            {links.map(({ link, id }) => (
              <PageAction key={id ?? link.label} link={link} locale={locale} />
            ))}
          </HStack>
        )}
      </VStack>
      {type === 'mediumImpact' && image}
    </VStack>
  )
}
