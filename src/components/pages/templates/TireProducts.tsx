import { Grid } from '@astryxdesign/core/Grid'
import { Divider } from '@astryxdesign/core/Divider'
import { VStack } from '@astryxdesign/core/Layout'
import { RenderHero } from '@/heros/RenderHero'
import { PageMedia } from '../PageContent'
import { RenderBlock } from '@/blocks/RenderBlocks'
import { ColumnContent } from '@/blocks/Content/Component'
import type { TemplateProps } from './types'

export function TireProducts({ page, locale }: TemplateProps) {
  const { hero } = page
  const split = (hero.type === 'highImpact' || hero.type === 'mediumImpact') && !!hero.media
  const media = <PageMedia media={hero.media} locale={locale} priority />
  return (
    <>
      {split ? (
        <section className="grid items-center gap-8 md:grid-cols-2">
          {hero.type === 'highImpact' && media}
          <RenderHero {...hero} type="lowImpact" align="start" title={page.title} locale={locale} />
          {hero.type === 'mediumImpact' && media}
        </section>
      ) : (
        <RenderHero {...hero} align="start" title={page.title} locale={locale} />
      )}
      {page.layout.map((block, index) =>
        block.blockType === 'content' ? (
          <Grid key={block.id ?? index} columns={{ minWidth: 260, max: 3, repeat: 'fit' }} gap={8}>
            {block.columns?.map((column, i) => (
              <VStack key={column.id ?? i} gap={5}>
                <Divider variant="strong" />
                <VStack gap={4} hAlign="start">
                  <ColumnContent column={column} locale={locale} />
                </VStack>
              </VStack>
            ))}
          </Grid>
        ) : (
          <RenderBlock key={block.id ?? index} block={block} locale={locale} />
        ),
      )}
    </>
  )
}
