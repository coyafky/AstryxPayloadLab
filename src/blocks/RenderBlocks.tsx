import { TrustBlock } from './Trust/Component'
import { Fragment } from 'react'
import { HStack } from '@astryxdesign/core/Layout'
import { Section } from '@astryxdesign/core/Section'
import { Divider } from '@astryxdesign/core/Divider'
import { PageAction, PageMedia, PageText } from '@/components/pages/PageContent'
import type { Page } from '@/payload-types'
import type { Locale } from '@/utilities/locales'
import { ArchiveBlock } from './ArchiveBlock/Component'
import { ContentBlock } from './Content/Component'
import { FormBlock } from './Form/Component'

export function RenderBlock({ block, locale }: { block: Page['layout'][number]; locale: Locale }) {
  switch (block.blockType) {
    default:
      return <TrustBlock block={block} locale={locale} />
    case 'content':
      return <ContentBlock {...block} locale={locale} />
    case 'mediaBlock':
      return <PageMedia media={block.media} locale={locale} />
    case 'archive':
      return <ArchiveBlock {...block} locale={locale} />
    case 'formBlock':
      return typeof block.form === 'object' && block.form ? (
        <FormBlock
          form={block.form}
          enableIntro={!!block.enableIntro}
          introContent={block.introContent ?? undefined}
          locale={locale}
        />
      ) : null
    case 'cta':
      return (
        <Section variant="muted" padding={6}>
          <HStack vAlign="center" hAlign="between" wrap="wrap" gap={5}>
            <PageText data={block.richText} locale={locale} />
            <HStack gap={3} wrap="wrap">
              {block.links?.map(({ link, id }) => (
                <PageAction key={id ?? link.label} link={link} locale={locale} />
              ))}
            </HStack>
          </HStack>
        </Section>
      )
  }
}

export function RenderBlocks({ blocks, locale }: { blocks: Page['layout']; locale: Locale }) {
  return blocks?.map((block, index) => (
    <Fragment key={block.id ?? index}>
      {block.blockType === 'content' && <Divider />}
      <RenderBlock block={block} locale={locale} />
    </Fragment>
  ))
}
