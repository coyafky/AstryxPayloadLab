import { RenderHero } from '@/heros/RenderHero'
import { RenderBlock } from '@/blocks/RenderBlocks'
import { ReadingNav } from '@/blocks/Reading/ReadingNav'
import type { TemplateProps } from './types'

export function ReadingLab({ page, locale }: TemplateProps) {
  const chapters = page.layout.map((block, i) => ({
    id: 'part-' + (block.id ?? i),
    label: ('heading' in block && block.heading) || block.blockName || block.blockType,
  }))
  return (
    <>
      <RenderHero {...page.hero} title={page.title} locale={locale} align="start" />
      <article data-testid="reading-lab" className="min-w-0 w-full">
        <ReadingNav chapters={chapters} locale={locale} />
        {page.layout.map((block, i) => (
          <section
            id={chapters[i].id}
            key={chapters[i].id}
            className="scroll-mt-36 border-b border-neutral-200 py-10 md:py-14"
          >
            <RenderBlock block={block} locale={locale} />
          </section>
        ))}
      </article>
    </>
  )
}
