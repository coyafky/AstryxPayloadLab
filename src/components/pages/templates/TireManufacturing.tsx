import { Divider } from '@astryxdesign/core/Divider'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { RenderHero } from '@/heros/RenderHero'
import { RenderBlock } from '@/blocks/RenderBlocks'
import type { TemplateProps } from './types'

export function TireManufacturing({ page, locale }: TemplateProps) {
  let step = 0
  return (
    <>
      <RenderHero {...page.hero} align="start" title={page.title} locale={locale} />
      {page.layout.map((block, index) => {
        if (block.blockType !== 'content')
          return <RenderBlock key={block.id ?? index} block={block} locale={locale} />
        step += 1
        return (
          <VStack key={block.id ?? index} gap={6}>
            <Divider variant="strong" />
            <HStack gap={6} vAlign="start">
              <Text type="display-1" color="secondary">
                {String(step).padStart(2, '0')}
              </Text>
              <RenderBlock block={block} locale={locale} />
            </HStack>
          </VStack>
        )
      })}
    </>
  )
}
