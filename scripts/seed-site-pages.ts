import { getPayload } from 'payload'

import config from '../src/payload.config'
import type { Locale } from '../src/utilities/locales'

type Section = {
  heading: string
  paragraphs?: string[]
  bullets?: string[]
}

type PageSeed = {
  title: string
  slug: string
  heading: string
  summary: string
  sections: Section[]
  meta: Partial<Record<Locale, { title: string; description: string }>>
}

const textNode = (text: string) => ({
  type: 'text',
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
  text,
  version: 1,
})

const paragraph = (text: string) => ({
  type: 'paragraph',
  children: [textNode(text)],
  direction: null,
  format: '',
  indent: 0,
  textFormat: 0,
  version: 1,
})

const heading = (text: string, tag: 'h1' | 'h2' | 'h3' = 'h2') => ({
  type: 'heading',
  children: [textNode(text)],
  direction: null,
  format: '',
  indent: 0,
  tag,
  version: 1,
})

const bullets = (items: string[]) => ({
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  children: items.map((item) => ({
    type: 'listitem',
    value: 1,
    children: [textNode(item)],
    direction: null,
    format: '',
    indent: 0,
    version: 1,
  })),
  direction: null,
  format: '',
  indent: 0,
  version: 1,
})

type SectionNode = ReturnType<typeof heading | typeof paragraph | typeof bullets>

const richText = (children: SectionNode[]) => ({
  root: {
    type: 'root',
    children,
    direction: null,
    format: '' as const,
    indent: 0,
    version: 1,
  },
})

function buildSectionNodes(sections: Section[]) {
  const nodes: SectionNode[] = []
  for (const section of sections) {
    nodes.push(heading(section.heading, 'h2'))
    for (const text of section.paragraphs ?? []) nodes.push(paragraph(text))
    if (section.bullets?.length) nodes.push(bullets(section.bullets))
  }
  return nodes
}

const pages: PageSeed[] = [
  {
    title: 'About Meridian',
    slug: 'about',
    heading: 'About Meridian',
    summary:
      'A factory-direct manufacturer of forged and flow-formed alloy wheels and industrial components.',
    sections: [
      {
        heading: 'Company profile',
        paragraphs: [
          'Meridian is a factory-direct B2B supplier of forged and flow-formed alloy wheels and industrial components. We serve distributors, tuning shops and private-label brands in 60+ export markets.',
          'One accountable team handles your order from drawing to container loading — tooling, material selection, finishing, inspection and export documents.',
        ],
      },
      {
        heading: 'Factory at a glance',
        bullets: [
          '16+ years of manufacturing experience',
          '12,000 m² in-house factory floor',
          'In-house forging, flow forming, CNC machining and finishing',
          'Starting MOQ of 4 pcs for wheel categories',
          'EXW / FOB / CIF terms with export packaging',
        ],
      },
      {
        heading: 'Certifications & compliance',
        paragraphs: [
          'ISO 9001, ISO 14001, CE, RoHS and third-party SGS / TÜV inspection reports are available with every quotation. Wheel load and impact testing follows DOT / JWL requirements.',
        ],
      },
    ],
    meta: {
      en: {
        title: 'About Meridian',
        description:
          'Factory-direct alloy wheel and industrial component manufacturer with 16+ years of experience in 60+ export markets.',
      },
      zh: {
        title: '关于 Meridian',
        description: '工厂直供铝合金轮毂与工业部件制造商，16 年以上制造经验，出口 60+ 国家。',
      },
    },
  },
  {
    title: 'Manufacturing Capability',
    slug: 'manufacturing-capability',
    heading: 'Manufacturing capability & quality control',
    summary:
      'In-house forging, flow forming, CNC machining, finishing and inspection under one roof.',
    sections: [
      {
        heading: 'Production lines',
        bullets: [
          'Forging and flow-forming lines for 17"–22" alloy wheels',
          'CNC machining and drilling with fixture calibration per model',
          'In-house surface finishing: brushed, matte, gloss, bronze and gold',
          'Automated dimensional and run-out inspection',
        ],
      },
      {
        heading: 'Quality control',
        paragraphs: [
          'Every batch ships with material certificates, dimensional inspection reports and load test data. Pre-production samples and first-article approval are available before mass production.',
          'Typical lead time is 10–20 days after deposit, with export packing and container loading photos shared before dispatch.',
        ],
      },
      {
        heading: 'Capacity at a glance',
        bullets: [
          '12,000 m² factory floor',
          'Monthly capacity supporting container-level wholesale orders',
          'MOQ from 4 pcs per style for wheel categories',
          'Dedicated export documentation and booking support',
        ],
      },
    ],
    meta: {
      en: {
        title: 'Manufacturing Capability',
        description:
          'In-house forging, flow forming, CNC machining, finishing and inspection for forged and flow-formed alloy wheels.',
      },
      zh: {
        title: '生产能力与质量控制',
        description: '自有锻造、旋压、CNC 机加、涂装与检验产线，支持锻造及旋压铝合金轮毂。',
      },
    },
  },
  {
    title: 'OEM / ODM Custom Wheels',
    slug: 'oem-custom-wheels',
    heading: 'OEM / ODM custom wheel manufacturing',
    summary:
      'Send your drawing or sample — we handle tooling, material, finish, branding and packaging.',
    sections: [
      {
        heading: 'What you can customise',
        bullets: [
          'Diameter (17"–22"), width J-value, PCD and offset (ET)',
          'Material: 6061-T6 / 7075-T6 forged or A356 flow-formed',
          'Forging process: monoblock, 2-piece, 3-piece',
          'Finishing: brushed grey, matte black, gloss black, bronze, gold',
          'Logo engraving, center cap and branded packaging',
        ],
      },
      {
        heading: 'How OEM orders work',
        bullets: [
          '1. Share requirements — model, dimensions, quantity, target price or upload a drawing',
          '2. Quotation & sample — costed proposal within 1 business day, optional pre-production sample',
          '3. Production approval — tooling and first-article approval, then batch production with inspection reports',
          '4. Shipment & documents — export packing, booking and complete shipping documents',
        ],
      },
      {
        heading: 'MOQ, lead time and trade terms',
        paragraphs: [
          'Wheel categories start at 4 pcs per style; custom tooling may require a higher MOQ. Typical lead time is 10–20 days after deposit. We quote EXW, FOB and CIF terms.',
        ],
      },
    ],
    meta: {
      en: {
        title: 'OEM / ODM Custom Wheels',
        description:
          'Custom forged and flow-formed alloy wheels built to your drawing or brand: sizes, PCD, offset, finish, logo and packaging.',
      },
      zh: {
        title: 'OEM / ODM 轮毂定制',
        description: '按图纸或品牌定制锻造/旋压铝合金轮毂：尺寸、PCD、偏距、表面处理、Logo 与包装。',
      },
    },
  },
  {
    title: 'Products',
    slug: 'products',
    heading: 'Products',
    summary:
      'Forged and flow-formed alloy wheels plus industrial components, built to your specification.',
    sections: [
      {
        heading: 'Product lines',
        bullets: [
          'Forged wheels — 6061-T6 / 7075-T6, monoblock, 2-piece and 3-piece',
          'Flow-formed wheels — A356 aluminum, lightweight or strengthened',
          'OEM / ODM custom wheel programs',
          'Industrial pumps, valves, motors and control equipment',
        ],
      },
      {
        heading: 'Browse the catalog',
        paragraphs: [
          'The live product catalog is the code-driven Products route (/[locale]/products), backed by the Payload Products collection and category specification templates. Each product page shows price range, MOQ, lead time, key attributes and full category specs.',
        ],
      },
    ],
    meta: {
      en: {
        title: 'Products',
        description: 'Forged and flow-formed alloy wheels and industrial components from the factory.',
      },
      zh: {
        title: '产品中心',
        description: '工厂直供锻造与旋压铝合金轮毂及工业部件。',
      },
    },
  },
  {
    title: 'Blog & Insights',
    slug: 'blog',
    heading: 'Blog & insights',
    summary: 'Buyer guides, manufacturing notes and company updates.',
    sections: [
      {
        heading: 'From the factory floor',
        paragraphs: [
          'Articles are managed in the Payload Posts collection (with Categories) and rendered through the template blog routes. This page is the landing page for the blog.',
          'Topics cover forged vs flow-formed wheels, fitment basics (PCD, offset, center bore), MOQ planning, export packaging and trade terms.',
        ],
      },
    ],
    meta: {
      en: {
        title: 'Blog & Insights',
        description: 'Buyer guides, wheel manufacturing notes and company updates.',
      },
      zh: {
        title: '博客与资讯',
        description: '买家指南、轮毂制造笔记与公司动态。',
      },
    },
  },
]

function buildHero(seed: PageSeed) {
  return {
    type: 'lowImpact' as const,
    richText: richText([heading(seed.heading, 'h1'), paragraph(seed.summary)]),
    links: [],
  }
}

function buildLayout(seed: PageSeed) {
  return [
    {
      blockType: 'content' as const,
      blockName: 'Content Block',
      columns: [
        {
          size: 'full' as const,
          richText: richText(buildSectionNodes(seed.sections)),
          enableLink: false,
        },
      ],
    },
  ]
}

const payload = await getPayload({ config })

const existing = await payload.find({
  collection: 'pages',
  limit: 100,
  depth: 0,
  locale: 'en',
  sort: 'id',
  overrideAccess: true,
})
const docs = existing.docs as Array<{
  id: number
  title?: string | null
  slug?: string | null
  _status?: string | null
}>
const bySlug = new Map(docs.filter((doc) => doc.slug).map((doc) => [doc.slug as string, doc]))
const blanks = docs.filter((doc) => !doc.title && !doc.slug)

let blankIndex = 0
for (const seed of pages) {
  const existingDoc = bySlug.get(seed.slug)
  const targetId = existingDoc?.id ?? blanks[blankIndex++]?.id
  const data = {
    title: seed.title,
    slug: seed.slug,
    _status: 'published' as const,
    hero: buildHero(seed),
    layout: buildLayout(seed),
  }

  let id = targetId
  if (id) {
    await payload.update({
      collection: 'pages',
      id,
      locale: 'en',
      data,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    console.log(`updated page ${seed.slug} (id ${id})`)
  } else {
    const created = await payload.create({
      collection: 'pages',
      locale: 'en',
      data,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    id = created.id
    console.log(`created page ${seed.slug} (id ${id})`)
  }

  for (const [locale, meta] of Object.entries(seed.meta) as Array<
    [Locale, { title: string; description: string }]
  >) {
    await payload.update({
      collection: 'pages',
      id,
      locale,
      data: { meta },
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
  }
}

// Contact meta (page already exists from the template seed).
const contact = bySlug.get('contact')
if (contact) {
  const contactMeta: PageSeed['meta'] = {
    en: {
      title: 'Contact Meridian',
      description: 'Talk to the Meridian export sales team for quotations, samples and custom wheel projects.',
    },
    zh: {
      title: '联系 Meridian',
      description: '联系 Meridian 外贸销售团队，获取报价、样品与轮毂定制方案。',
    },
  }
  for (const [locale, meta] of Object.entries(contactMeta) as Array<
    [Locale, { title: string; description: string }]
  >) {
    await payload.update({
      collection: 'pages',
      id: contact.id,
      locale,
      data: { meta },
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
  }
  console.log('updated contact meta')
}

// Remove leftover empty drafts (beyond the named pages).
for (; blankIndex < blanks.length; blankIndex += 1) {
  const extra = blanks[blankIndex]
  if (extra) {
    await payload.delete({
      collection: 'pages',
      id: extra.id,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    console.log(`removed extra blank draft (id ${extra.id})`)
  }
}

const after = await payload.find({
  collection: 'pages',
  limit: 100,
  depth: 0,
  locale: 'en',
  sort: 'id',
  overrideAccess: true,
})
console.log(
  'pages now:',
  after.docs.map((doc) => `${doc.id}:${doc.title || '(blank)'}:${doc.slug || '-'}:${(doc as { _status?: string })._status || '-'}`),
)
process.exit(0)
