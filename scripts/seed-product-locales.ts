import { getPayload } from 'payload'

import config from '../src/payload.config'

const translations = {
  en: {
    name: 'Astryx × Payload Starter Kit',
    description:
      'A demo product seeded in Payload. Its name, description, and image are read by Next.js and rendered inside Astryx cards.',
  },
  zh: {
    name: 'Astryx × Payload 入门套装',
    description:
      '在 Payload 中种入的演示产品。Next.js 按当前语言读取它的名称、描述和图片，并用 Astryx 卡片组件渲染。',
  },
  th: {
    name: 'Astryx × Payload ชุดเริ่มต้น',
    description:
      'สินค้าตัวอย่างที่สร้างใน Payload ชื่อ คำอธิบาย และรูปภาพถูกอ่านโดย Next.js ตามภาษาที่เลือก และแสดงผลด้วยการ์ด Astryx',
  },
  ar: {
    name: 'Astryx × حزمة بداية Payload',
    description:
      'منتج تجريبي تم إنشاؤه في Payload؛ يقرأ Next.js اسمه ووصفه وصورته حسب اللغة المختارة ويعرضها باستخدام بطاقات Astryx.',
  },
} as const

const payload = await getPayload({ config })

const existing = await payload.find({
  collection: 'products',
  limit: 1,
  depth: 0,
  sort: '-createdAt',
  locale: 'en',
})

let id = existing.docs[0]?.id

if (!id) {
  const created = await payload.create({
    collection: 'products',
    locale: 'en',
    data: translations.en,
  })
  id = created.id
  payload.logger.info(`Created demo product ${id}`)
}

for (const locale of ['en', 'zh', 'th', 'ar'] as const) {
  const data = translations[locale]
  await payload.update({
    collection: 'products',
    id,
    locale,
    data,
  })
  payload.logger.info(`Updated product ${id} locale=${locale}`)
}

for (const locale of ['en', 'zh', 'th', 'ar'] as const) {
  const res = await payload.find({
    collection: 'products',
    where: { id: { equals: id } },
    limit: 1,
    depth: 0,
    locale,
  })
  const doc = res.docs[0]
  console.log(JSON.stringify({ locale, name: doc?.name, description: doc?.description }))
}

process.exit(0)
