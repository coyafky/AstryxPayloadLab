import { RenderBlock } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { Chapters, ProductViews } from '@/blocks/Interaction/LabControls'
import { loadInteractionProducts } from '@/server/content/loadInteractionProducts'
import type { TemplateProps } from './types'

export async function InteractionLab({ page, locale }: TemplateProps) {
  const products = await loadInteractionProducts(locale)
  const title = { zh: '产品选型', en: 'Choose products', th: 'เลือกสินค้า', ar: 'اختيار المنتجات' }[
    locale
  ]
  const chapters = page.layout.map((b, i) => ({
    id: 'part-' + (b.id ?? i),
    label: ('heading' in b && b.heading) || b.blockName || b.blockType,
  }))
  return (
    <>
      <RenderHero {...page.hero} title={page.title} locale={locale} align="start" />
      <section className="w-full min-w-0">
        <Chapters chapters={[...chapters, { id: 'models', label: title }]} />
        {page.layout.map((b, i) => (
          <section id={chapters[i].id} key={chapters[i].id} className="scroll-mt-32 py-9">
            <RenderBlock block={b} locale={locale} />
          </section>
        ))}
        <section id="models" className="min-h-screen scroll-mt-32 py-9">
          <ProductViews products={products} title={title} locale={locale} />
        </section>
      </section>
    </>
  )
}
