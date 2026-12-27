import { Divider } from '@astryxdesign/core/Divider'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { RenderHero } from '@/heros/RenderHero'
import { RenderBlock } from '@/blocks/RenderBlocks'
import { ColumnContent } from '@/blocks/Content/Component'
import type { TemplateProps } from './types'

export function WheelManufacturing({ page, locale }: TemplateProps) {
  return (
    <>
      <RenderHero {...page.hero} title={page.title} locale={locale} />
      {page.layout.map((block, index) => {
        const previous = page.layout[index - 1]
        const next = page.layout[index + 1]
        // Pair only adjacent content and media so editor ordering stays intact.
        if (block.blockType === 'mediaBlock' && previous?.blockType === 'content') return null
        if (block.blockType !== 'content')
          return <RenderBlock key={block.id ?? index} block={block} locale={locale} />
        const paired = next?.blockType === 'mediaBlock'
        return (
          <section
            key={block.id ?? index}
            className={paired ? 'grid items-center gap-8 md:grid-cols-2' : undefined}
          >
            <VStack gap={5}>
              {block.columns?.map((column, i) => (
                <VStack key={column.id ?? i} gap={5}>
                  <Divider />
                  <HStack gap={4} vAlign="start">
                    <Text type="large" weight="semibold" color="secondary">
                      {String(i + 1).padStart(2, '0')}
                    </Text>
                    <VStack gap={3} hAlign="start">
                      <ColumnContent column={column} locale={locale} />
                    </VStack>
                  </HStack>
                </VStack>
              ))}
            </VStack>
            {paired && <RenderBlock block={next} locale={locale} />}
          </section>
        )
      })}
    </>
  )
}
