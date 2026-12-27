import { Divider } from '@astryxdesign/core/Divider'
import { Section } from '@astryxdesign/core/Section'
import { VStack } from '@astryxdesign/core/Layout'
import { RenderHero } from '@/heros/RenderHero'
import { RenderBlock, RenderBlocks } from '@/blocks/RenderBlocks'
import { ColumnContent } from '@/blocks/Content/Component'
import type { TemplateProps } from './types'

export function CustomAluminum({ page, locale }: TemplateProps) {
  const formIndex = page.layout.findIndex((block) => block.blockType === 'formBlock')
  const before = formIndex < 0 ? page.layout : page.layout.slice(0, formIndex)
  const form = page.layout[formIndex]
  return (
    <>
      <section className={form ? 'grid items-start gap-10 lg:grid-cols-2' : undefined}>
        <VStack gap={6}>
          <RenderHero {...page.hero} align="start" title={page.title} locale={locale} />
          {before.map((block, index) =>
            block.blockType === 'content' ? (
              <VStack key={block.id ?? index} gap={5}>
                {block.columns?.map((column, i) => (
                  <VStack key={column.id ?? i} gap={4} hAlign="start">
                    <Divider />
                    <ColumnContent column={column} locale={locale} />
                  </VStack>
                ))}
              </VStack>
            ) : (
              <RenderBlock key={block.id ?? index} block={block} locale={locale} />
            ),
          )}
        </VStack>
        {form && (
          <Section variant="muted" padding={6}>
            <RenderBlock block={form} locale={locale} />
          </Section>
        )}
      </section>
      {form && <RenderBlocks blocks={page.layout.slice(formIndex + 1)} locale={locale} />}
    </>
  )
}
