import { getPayload } from 'payload'

import config from '../src/payload.config'
import type { Locale } from '../src/utilities/locales'

type MetaEntry = { title: string; description: string }

const entries: Record<Locale, MetaEntry> = {
  en: {
    title: 'Factory-direct wheels and industrial components',
    description:
      'Meridian supplies forged and flow-formed alloy wheels and industrial components to distributors and private-label brands worldwide.',
  },
  zh: {
    title: '工厂直供轮毂与工业部件定制',
    description:
      'Meridian 为全球经销商与自有品牌客户生产锻造及旋压铝合金轮毂和工业部件，支持 OEM / ODM 定制。',
  },
  th: {
    title: 'ล้อแม็กและชิ้นส่วนอุตสาหกรรมจากโรงงาน',
    description:
      'Meridian ผลิตล้ออะลูมิเนียมและชิ้นส่วนอุตสาหกรรมสำหรับผู้จัดจำหน่ายและแบรนด์ OEM / ODM ทั่วโลก',
  },
  ar: {
    title: 'جنوط ومكوّنات صناعية مباشرة من المصنع',
    description:
      'تصنع Meridian جنوط ألمنيوم ومكوّنات صناعية للموزعين والعلامات الخاصة مع حلول OEM / ODM.',
  },
}

const payload = await getPayload({ config })
const { docs } = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'home' } },
  limit: 1,
  depth: 0,
})
const home = docs[0]
if (!home) throw new Error('home page not found')

for (const [locale, meta] of Object.entries(entries) as Array<[Locale, MetaEntry]>) {
  await payload.update({
    collection: 'pages',
    id: home.id,
    locale,
    data: {
      meta: {
        title: meta.title,
        description: meta.description,
        image: 4,
      },
    },
    // Running outside a Next.js request (no static generation store): skip revalidatePath.
    context: { disableRevalidate: true },
  })
  console.log(`home meta updated: ${locale}`)
}

console.log('pages meta localized seeded for home (id ' + home.id + ')')
process.exit(0)
