import fs from 'node:fs/promises'
import path from 'node:path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const SOURCE_DIR = process.env.CAROUSEL_SOURCE_DIR || path.resolve('demo-images')
const MANIFEST_PATH = path.resolve(process.cwd(), 'docs/evidence/carousel-media.json')

const EXAMPLE_IMAGES = {
  main: 'HXjHKVoaMAAecPk (1).png',
  gallery: ['HXjIv-WaUAAXYuz.png', 'HXjIv-YbwAAazzf (1).png', 'HXjIv8Da4AAk24x'],
}

const variantsByLocale = {
  en: [
    {
      key: 'style',
      label: 'Art style',
      display: 'buttons',
      options: [{ label: 'Anime key visual' }, { label: 'Chibi sticker set' }, { label: 'Monochrome line art' }],
    },
    {
      key: 'license',
      label: 'Commercial license',
      display: 'buttons',
      options: [{ label: 'Single brand' }, { label: 'Multi-channel' }, { label: 'Extended merchandise' }],
    },
    {
      key: 'format',
      label: 'Delivery format',
      display: 'buttons',
      options: [{ label: 'PNG + JPG' }, { label: 'Layered PSD + PNG' }],
    },
  ],
  zh: [
    {
      key: 'style',
      label: '画风',
      display: 'buttons',
      options: [{ label: '日系主视觉' }, { label: 'Q版贴纸' }, { label: '黑白线稿' }],
    },
    {
      key: 'license',
      label: '商用授权',
      display: 'buttons',
      options: [{ label: '单品牌授权' }, { label: '多渠道授权' }, { label: '周边延展授权' }],
    },
    {
      key: 'format',
      label: '交付格式',
      display: 'buttons',
      options: [{ label: 'PNG + JPG' }, { label: '分层 PSD + PNG' }],
    },
  ],
  th: [
    {
      key: 'style',
      label: 'สไตล์ภาพ',
      display: 'buttons',
      options: [{ label: 'ภาพหลักสไตล์อนิเมะ' }, { label: 'ชุดสติกเกอร์ชิบิ' }, { label: 'เส้นร่างขาวดำ' }],
    },
    {
      key: 'license',
      label: 'สิทธิ์การใช้งานเชิงพาณิชย์',
      display: 'buttons',
      options: [{ label: 'แบรนด์เดียว' }, { label: 'หลายช่องทาง' }, { label: 'ต่อยอดสินค้าที่ระลึก' }],
    },
    {
      key: 'format',
      label: 'รูปแบบไฟล์ส่งมอบ',
      display: 'buttons',
      options: [{ label: 'PNG + JPG' }, { label: 'PSD แบบเลเยอร์ + PNG' }],
    },
  ],
  ar: [
    {
      key: 'style',
      label: 'أسلوب الرسم',
      display: 'buttons',
      options: [{ label: 'صورة رئيسية بأنمي' }, { label: 'مجموعة ملصقات تشيبي' }, { label: 'رسم خطي بالأبيض والأسود' }],
    },
    {
      key: 'license',
      label: 'ترخيص تجاري',
      display: 'buttons',
      options: [{ label: 'علامة واحدة' }, { label: 'متعدد القنوات' }, { label: 'موسّع للمنتجات التذكارية' }],
    },
    {
      key: 'format',
      label: 'صيغة التسليم',
      display: 'buttons',
      options: [{ label: 'PNG + JPG' }, { label: 'PSD طبقي + PNG' }],
    },
  ],
} satisfies Record<string, Array<Record<string, unknown>>>

const specsByLocale = {
  en: [
    ['Model', 'ART-01'],
    ['Set contents', '1 hero visual + 3 supporting illustrations'],
    ['Resolution', '2048 × 2048 px / 3000 × 2000 px'],
    ['File formats', 'PNG, JPG, layered PSD'],
    ['Revision rounds', '2 rounds included'],
    ['License scope', 'Commercial use, single brand by default'],
  ],
  zh: [
    ['型号', 'ART-01'],
    ['套装内容', '1 张主视觉 + 3 张配套插画'],
    ['分辨率', '2048 × 2048 px / 3000 × 2000 px'],
    ['文件格式', 'PNG、JPG、分层 PSD'],
    ['修改次数', '含 2 轮修改'],
    ['授权范围', '默认单品牌商用授权'],
  ],
  th: [
    ['รุ่น', 'ART-01'],
    ['ชุดประกอบด้วย', 'ภาพหลัก 1 ภาพ + ภาพประกอบเสริม 3 ภาพ'],
    ['ความละเอียด', '2048 × 2048 px / 3000 × 2000 px'],
    ['รูปแบบไฟล์', 'PNG, JPG, PSD แบบเลเยอร์'],
    ['รอบการแก้ไข', 'รวม 2 รอบ'],
    ['ขอบเขตสิทธิ์', 'ใช้งานเชิงพาณิชย์สำหรับแบรนด์เดียวโดยค่าเริ่มต้น'],
  ],
  ar: [
    ['الطراز', 'ART-01'],
    ['محتويات الحزمة', 'صورة رئيسية واحدة + 3 صور مساندة'],
    ['الدقة', '2048 × 2048 بكسل / 3000 × 2000 بكسل'],
    ['صيغ الملفات', 'PNG وJPG وPSD طبقي'],
    ['جولات التعديل', 'جولتان مشمولتان'],
    ['نطاق الترخيص', 'استخدام تجاري لعلامة واحدة افتراضيًا'],
  ],
} satisfies Record<string, Array<[string, string]>>

const customizationsByLocale = {
  en: [
    { label: 'Additional character', price: '+$120', note: 'Minimum order 1 pack' },
    { label: 'Layered source files', price: '+$40', note: 'Included with PSD delivery' },
    { label: 'Rush delivery', price: '+$80', note: '3–5 business days' },
  ],
  zh: [
    { label: '追加角色', price: '+$120', note: '起订 1 套' },
    { label: '分层源文件', price: '+$40', note: '随 PSD 交付' },
    { label: '加急交付', price: '+$80', note: '3–5 个工作日' },
  ],
  th: [
    { label: 'ตัวละครเพิ่มเติม', price: '+$120', note: 'ขั้นต่ำ 1 ชุด' },
    { label: 'ไฟล์ต้นฉบับแบบเลเยอร์', price: '+$40', note: 'รวมกับการส่งมอบ PSD' },
    { label: 'ส่งมอบด่วน', price: '+$80', note: '3–5 วันทำการ' },
  ],
  ar: [
    { label: 'شخصية إضافية', price: '+$120', note: 'الحد الأدنى حزمة واحدة' },
    { label: 'ملفات المصدر الطبقية', price: '+$40', note: 'مشمولة مع تسليم PSD' },
    { label: 'تسليم مستعجل', price: '+$80', note: '3–5 أيام عمل' },
  ],
} satisfies Record<string, Array<{ label: string; price: string; note: string }>>

const localizedContent = {
  en: {
    name: 'Custom Anime Character Illustration Pack',
    description:
      'Four-piece original character illustration set for brands, game studios and merchandise teams — one hero key visual plus three supporting illustrations, delivered in print-ready and digital formats.',
    keywords: 'anime illustration, character art, key visual, chibi portrait, merchandise design, brand mascot',
    applications: 'brand campaign, game promotion, merchandise, social media',
    leadTime: '7–15 days',
  },
  zh: {
    name: '定制二次元角色插画套装',
    description:
      '面向品牌、游戏工作室与周边团队的四件套原创角色插画：1 张主视觉 + 3 张配套插画，提供印刷级与数字版交付文件。',
    keywords: '二次元插画, 角色设计, 主视觉, Q版头像, 周边设计, 品牌吉祥物',
    applications: '品牌活动, 游戏宣发, 周边产品, 社交媒体',
    leadTime: '7–15 天',
  },
  th: {
    name: 'ชุดภาพประกอบตัวละครอนิเมะแบบกำหนดเอง',
    description:
      'ชุดภาพประกอบตัวละครต้นฉบับ 4 ชิ้นสำหรับแบรนด์ สตูดิโอเกม และทีมสินค้าที่ระลึก ประกอบด้วยภาพหลัก 1 ภาพและภาพประกอบเสริม 3 ภาพ ส่งมอบทั้งไฟล์สิ่งพิมพ์และดิจิทัล',
    keywords: 'ภาพประกอบอนิเมะ, ออกแบบตัวละคร, คีย์วิชวล, ภาพวาดชิบิ, งานดีไซน์สินค้าที่ระลึก, มาสคอตแบรนด์',
    applications: 'แคมเปญแบรนด์, โปรโมตเกม, สินค้าที่ระลึก, โซเชียลมีเดีย',
    leadTime: '7–15 วัน',
  },
  ar: {
    name: 'حزمة رسوم توضيحية لشخصيات أنمي مخصصة',
    description:
      'مجموعة من أربع رسوم توضيحية لشخصيات أصلية للعلامات التجارية واستوديوهات الألعاب وفرق المنتجات — صورة رئيسية واحدة وثلاث صور مساندة، تُسلَّم بصيغ رقمية وجاهزة للطباعة.',
    keywords: 'رسوم أنمي, تصميم شخصيات, صورة رئيسية, صور تشيبي, تصميم منتجات تذكارية, تميمة العلامة',
    applications: 'حملات العلامة, ترويج الألعاب, المنتجات التذكارية, وسائل التواصل',
    leadTime: '7–15 يومًا',
  },
} satisfies Record<string, Record<string, string>>

const locales = ['en', 'zh', 'th', 'ar'] as const

async function main() {
  const stat = await fs.stat(SOURCE_DIR)
  if (!stat.isDirectory()) throw new Error(`Image source is not a directory: ${SOURCE_DIR}`)

  const manifest = JSON.parse(await fs.readFile(MANIFEST_PATH, 'utf8')) as {
    sourceDir: string
    uploaded: Array<{ id: number; sourceName: string }>
  }
  if (manifest.sourceDir !== SOURCE_DIR) {
    throw new Error(`Manifest source mismatch: ${manifest.sourceDir} !== ${SOURCE_DIR}`)
  }
  const mediaBySource = new Map(manifest.uploaded.map((item) => [item.sourceName, item.id]))
  const mainId = mediaBySource.get(EXAMPLE_IMAGES.main)
  const galleryIds = EXAMPLE_IMAGES.gallery.map((name) => mediaBySource.get(name))
  if (!mainId || galleryIds.some((id) => !id)) {
    throw new Error(
      'Example images are not in Media yet. Run `node --env-file=.env --import tsx scripts/upload-carousel-media.ts` first.',
    )
  }

  const payload = await getPayload({ config })
  const existing = await payload.find({
    collection: 'products',
    where: { model: { equals: 'ART-01' } },
    limit: 1,
    depth: 0,
    locale: 'en',
  })

  const baseData = {
    model: 'ART-01',
    slug: 'custom-anime-character-illustration-pack',
    priceMin: 180,
    priceMax: 680,
    moq: 1,
    soldCount: 24,
    image: mainId,
    gallery: galleryIds as number[],
  }

  let id = existing.docs[0]?.id
  if (!id) {
    const created = await payload.create({
      collection: 'products',
      locale: 'en',
      data: {
        ...baseData,
        ...localizedContent.en,
        variants: JSON.stringify(variantsByLocale.en),
        specs: JSON.stringify(
          specsByLocale.en.map(([label, value]) => ({ label, value })),
        ),
        customizations: JSON.stringify(customizationsByLocale.en),
      },
    })
    id = created.id
    payload.logger.info(`Created example product ART-01 (${id})`)
  } else {
    await payload.update({
      collection: 'products',
      id,
      locale: 'en',
      data: baseData,
    })
    payload.logger.info(`Updated example product ART-01 (${id})`)
  }

  for (const locale of locales) {
    await payload.update({
      collection: 'products',
      id,
      locale,
      data: {
        ...baseData,
        ...localizedContent[locale],
        variants: JSON.stringify(variantsByLocale[locale]),
        specs: JSON.stringify(
          specsByLocale[locale].map(([label, value]) => ({ label, value })),
        ),
        customizations: JSON.stringify(customizationsByLocale[locale]),
      },
    })
  }

  console.log(
    JSON.stringify(
      {
        id,
        model: 'ART-01',
        slug: baseData.slug,
        sourceDir: SOURCE_DIR,
        mainImage: { id: mainId, sourceName: EXAMPLE_IMAGES.main },
        gallery: EXAMPLE_IMAGES.gallery.map((sourceName, index) => ({
          id: galleryIds[index],
          sourceName,
        })),
        adminUrl: `/admin/collections/products/${id}`,
        pdpPaths: locales.map((locale) => `/zh/products/${baseData.slug}`.replace('/zh/', `/${locale}/`)),
      },
      null,
      2,
    ),
  )
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
