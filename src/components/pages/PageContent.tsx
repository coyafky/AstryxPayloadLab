import { Button } from '@astryxdesign/core/Button'
import { VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { LinkJSXConverter, RichText } from '@payloadcms/richtext-lexical/react'
import type { Page, CallToActionBlock } from '@/payload-types'
import type { Locale } from '@/utilities/locales'
import { pagePath } from '@/utilities/pagePath'
import { Media } from '@/components/Media'

type PageLink = NonNullable<CallToActionBlock['links']>[number]['link']

export function PageAction({ link, locale }: { link: PageLink; locale: Locale }) {
  const ref = link.reference
  const target = ref && typeof ref.value === 'object' ? ref.value : null
  const href =
    link.type === 'reference' && target
      ? ref?.relationTo === 'posts'
        ? '/posts/' + target.slug
        : pagePath(target.slug, locale)
      : link.url
  if (!href || !link.label) return null
  return (
    <Button
      label={link.label}
      href={href}
      target={link.newTab ? '_blank' : undefined}
      variant={link.appearance === 'outline' ? 'secondary' : 'primary'}
      size="lg"
    />
  )
}

export function PageText({
  data,
  locale,
  lead = false,
  align = lead ? 'center' : 'start',
}: {
  data?: DefaultTypedEditorState | null
  locale: Locale
  lead?: boolean
  align?: 'start' | 'center'
}) {
  if (!data) return null
  return (
    <VStack gap={lead ? 5 : 3} className="max-w-prose">
      <RichText
        data={data}
        disableContainer
        converters={({ defaultConverters }) => ({
          ...defaultConverters,
          ...LinkJSXConverter({
            internalDocToHref: ({ linkNode }) => {
              const ref = linkNode.fields.doc
              if (!ref || typeof ref.value !== 'object' || typeof ref.value?.slug !== 'string')
                return ''
              return ref.relationTo === 'posts'
                ? '/posts/' + ref.value.slug
                : pagePath(ref.value.slug, locale)
            },
          }),
          heading: ({ node, nodesToJSX }) => {
            const level = Number(node.tag.slice(1)) as 1 | 2 | 3 | 4 | 5 | 6
            return (
              <Heading
                level={level}
                type={level === 1 ? 'display-2' : undefined}
                textWrap="balance"
                justify={align}
              >
                {nodesToJSX({ nodes: node.children, parent: node })}
              </Heading>
            )
          },
          paragraph: ({ node, nodesToJSX }) => (
            <Text
              as="p"
              type={lead ? 'large' : 'body'}
              color="secondary"
              justify={align}
              textWrap="pretty"
            >
              {nodesToJSX({ nodes: node.children, parent: node })}
            </Text>
          ),
        })}
      />
    </VStack>
  )
}

export function PageMedia({
  media,
  locale,
  priority = false,
}: {
  media: Page['hero']['media']
  locale: Locale
  priority?: boolean
}) {
  if (!media || typeof media !== 'object') return null
  return (
    <VStack as="figure" gap={2}>
      <Media
        resource={media}
        htmlElement={null}
        priority={priority}
        imgClassName="w-full rounded-2xl"
        videoClassName="w-full rounded-2xl"
      />
      <PageText data={media.caption} locale={locale} />
    </VStack>
  )
}
