import { ReadingLab } from './ReadingLab'
import { InteractionLab } from './InteractionLab'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import type { TemplateProps } from './types'
import { WheelManufacturing } from './WheelManufacturing'
import { TireProducts } from './TireProducts'
import { TireManufacturing } from './TireManufacturing'
import { CustomAluminum } from './CustomAluminum'

function DefaultTemplate({ page, locale }: TemplateProps) {
  return (
    <>
      <RenderHero {...page.hero} title={page.title} locale={locale} />
      <RenderBlocks blocks={page.layout} locale={locale} />
    </>
  )
}

const templates = {
  default: DefaultTemplate,
  interactionLab: InteractionLab,
  readingLab: ReadingLab,
  wheelManufacturing: WheelManufacturing,
  tireProducts: TireProducts,
  tireManufacturing: TireManufacturing,
  customAluminum: CustomAluminum,
} satisfies Record<NonNullable<TemplateProps['page']['template']>, React.ComponentType<TemplateProps>>

export function PageTemplate({ page, locale }: TemplateProps) {
  const Template = templates[page.template ?? 'default'] ?? DefaultTemplate
  return <Template page={{ ...page, layout: page.layout ?? [] }} locale={locale} />
}
