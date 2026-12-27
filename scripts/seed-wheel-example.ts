import { getPayload } from 'payload'

import config from '../src/payload.config'

type LocaleCode = 'en' | 'zh' | 'th' | 'ar'
type LocalizedText = Record<LocaleCode, string>

type AttributeOptionSpec = {
  value: string
  label: LocalizedText
}

type AttributeSpec = {
  key: string
  type: 'text' | 'number' | 'select' | 'boolean'
  unit?: string
  label: LocalizedText
  group: LocalizedText
  required?: boolean
  filterable?: boolean
  highlight?: boolean
  options?: AttributeOptionSpec[]
  helpText?: LocalizedText
}

const locales: LocaleCode[] = ['en', 'zh', 'th', 'ar']

const t = (en: string, zh: string, th: string, ar: string): LocalizedText => ({ en, zh, th, ar })
const same = (value: string): LocalizedText => ({ en: value, zh: value, th: value, ar: value })

const GROUP = {
  size: t('Size', '尺寸', 'ขนาด', 'المقاس'),
  fitment: t('Fitment', '安装参数', 'การติดตั้ง', 'التثبيت'),
  appearance: t('Appearance & accessories', '外观与附件', 'รูปลักษณ์และอุปกรณ์เสริม', 'المظهر والملحقات'),
  performance: t('Performance & construction', '性能与工艺', 'สมรรถนะและโครงสร้าง', 'الأداء والتصنيع'),
  general: t('General', '基本信息', 'ข้อมูลทั่วไป', 'عام'),
}

const finishLabels: LocalizedText[] = [
  t('Brushed grey', '拉丝灰', 'เทาขัด', 'رمادي مصقول'),
  t('Matte black', '哑光黑', 'ดำด้าน', 'أسود مطفي'),
  t('Gloss black', '亮黑', 'ดำเงา', 'أسود لامع'),
  t('Bronze', '古铜', 'บรอนซ์', 'برونزي'),
  t('Gold', '金色', 'ทอง', 'ذهبي'),
]
const finishValues = ['brushed-grey', 'matte-black', 'gloss-black', 'bronze', 'gold']

const finishOptions: AttributeOptionSpec[] = finishValues.map((value, index) => ({
  value,
  label: finishLabels[index],
}))

const commonAttributes: AttributeSpec[] = [
  {
    key: 'diameter',
    type: 'select',
    unit: '"',
    label: t('Diameter', '尺寸（直径）', 'เส้นผ่านศูนย์กลาง', 'القطر'),
    group: GROUP.size,
    required: true,
    filterable: true,
    highlight: true,
    options: ['17', '18', '19', '20', '21', '22'].map((value) => ({ value, label: same(value) })),
    helpText: t('Wheel diameter, e.g. 19".', '轮毂直径，例如 19 英寸。', 'เส้นผ่านศูนย์กลางล้อ เช่น 19 นิ้ว', 'قطر العجلة، مثل 19 بوصة.'),
  },
  {
    key: 'widthJ',
    type: 'select',
    label: t('Width (J)', '尺寸（J 值）', 'ความกว้าง (J)', 'العرض (J)'),
    group: GROUP.size,
    required: true,
    filterable: true,
    highlight: true,
    options: ['7.5J', '8J', '8.5J', '9J', '9.5J', '10J'].map((value) => ({ value, label: same(value) })),
    helpText: t('Rim width with J profile, e.g. 8.5J.', '轮辋宽度与 J 值，例如 8.5J。', 'ความกว้างขอบล้อและค่า J เช่น 8.5J', 'عرض الحافة مع قيمة J، مثل 8.5J.'),
  },
  {
    key: 'pcd',
    type: 'text',
    label: t('PCD', '孔距 PCD', 'PCD', 'نمط الثقوب PCD'),
    group: GROUP.fitment,
    required: true,
    filterable: true,
    highlight: true,
    helpText: t('Pitch circle diameter, e.g. 5×114.3.', '节圆直径与孔数，例如 5×114.3。', 'เส้นผ่านศูนย์กลางวงกลมรู เช่น 5×114.3', 'قطر دائرة الثقوب، مثل 5×114.3.'),
  },
  {
    key: 'centerBore',
    type: 'number',
    unit: 'mm',
    label: t('Center bore', '中心孔', 'รูกลาง', 'فتحة المركز'),
    group: GROUP.fitment,
    required: true,
    filterable: true,
    highlight: true,
    helpText: t('Center bore diameter in mm.', '中心孔直径（mm）。', 'เส้นผ่านศูนย์กลางรูกลาง (มม.)', 'قطر فتحة المركز بالمليمتر.'),
  },
  {
    key: 'centerCap',
    type: 'text',
    label: t('Center cap', '中心盖', 'ฝาครอบกลาง', 'غطاء المركز'),
    group: GROUP.appearance,
    required: false,
    highlight: true,
    helpText: t('Center cap spec, e.g. 67.1 mm OEM cap.', '中心盖规格，例如 67.1 mm 定制中心盖。', 'สเปกฝาครอบกลาง เช่น 67.1 มม. ฝา OEM', 'مواصفات غطاء المركز، مثل 67.1 مم غطاء OEM.'),
  },
  {
    key: 'weight',
    type: 'number',
    unit: 'kg',
    label: t('Weight', '重量', 'น้ำหนัก', 'الوزن'),
    group: GROUP.performance,
    required: true,
    filterable: true,
    highlight: true,
    helpText: t('Single wheel net weight in kg.', '单只轮毂净重（kg）。', 'น้ำหนักสุทธิต่อล้อ (กก.)', 'الوزن الصافي للعجلة الواحدة بالكيلوغرام.'),
  },
  {
    key: 'offset',
    type: 'number',
    unit: 'mm',
    label: t('Offset (ET)', '偏距 ET', 'ออฟเซต ET', 'الإزاحة ET'),
    group: GROUP.fitment,
    required: false,
    filterable: true,
    highlight: true,
    helpText: t('Wheel offset in mm, e.g. ET35.', '偏距（mm），例如 ET35。', 'ออฟเซตล้อ (มม.) เช่น ET35', 'إزاحة العجلة بالمليمتر، مثل ET35.'),
  },
  {
    key: 'loadRating',
    type: 'number',
    unit: 'kg',
    label: t('Load rating', '载荷', 'พิกัดน้ำหนักบรรทุก', 'معدل الحمولة'),
    group: GROUP.performance,
    required: false,
    filterable: true,
    helpText: t('Maximum load per wheel.', '单只轮毂最大载荷。', 'น้ำหนักสูงสุดต่อล้อ', 'أقصى حمولة للعجلة الواحدة.'),
  },
  {
    key: 'finish',
    type: 'select',
    label: t('Finishing', '表面处理', 'การเคลือบผิว', 'التشطيب'),
    group: GROUP.appearance,
    required: true,
    filterable: true,
    highlight: true,
    options: finishOptions,
  },
  {
    key: 'origin',
    type: 'text',
    label: t('Place of origin', '产地', 'แหล่งผลิต', 'بلد المنشأ'),
    group: GROUP.general,
    required: false,
    filterable: false,
    highlight: false,
  },
]

const forgedAttributes: AttributeSpec[] = [
  ...commonAttributes,
  {
    key: 'material',
    type: 'select',
    label: t('Material', '材质', 'วัสดุ', 'المادة'),
    group: GROUP.performance,
    required: true,
    filterable: true,
    highlight: true,
    options: [
      {
        value: '6061-t6',
        label: t('6061-T6 Aluminum', '6061-T6 铝合金', 'อะลูมิเนียม 6061-T6', 'ألمنيوم 6061-T6'),
      },
      {
        value: '7075-t6',
        label: t('7075-T6 Aluminum', '7075-T6 铝合金', 'อะลูมิเนียม 7075-T6', 'ألمنيوم 7075-T6'),
      },
    ],
  },
  {
    key: 'forgingProcess',
    type: 'select',
    label: t('Forging process', '锻造工艺', 'กระบวนการตีขึ้นรูป', 'عملية الطرق'),
    group: GROUP.performance,
    required: true,
    filterable: true,
    highlight: false,
    options: [
      {
        value: 'monoblock',
        label: t('Monoblock (1-piece)', '单片锻造 Monoblock', 'ชิ้นเดียว Monoblock', 'قطعة واحدة Monoblock'),
      },
      {
        value: 'two-piece',
        label: t('2-piece forged', '双片锻造 2-piece', 'สองชิ้น 2-piece', 'قطعتان 2-piece'),
      },
      {
        value: 'three-piece',
        label: t('3-piece forged', '三片锻造 3-piece', 'สามชิ้น 3-piece', 'ثلاث قطع 3-piece'),
      },
    ],
  },
]

const flowFormedAttributes: AttributeSpec[] = [
  ...commonAttributes,
  {
    key: 'material',
    type: 'select',
    label: t('Material', '材质', 'วัสดุ', 'المادة'),
    group: GROUP.performance,
    required: true,
    filterable: true,
    highlight: true,
    options: [
      {
        value: 'a356',
        label: t('A356 Aluminum', 'A356 铝合金', 'อะลูมิเนียม A356', 'ألمنيوم A356'),
      },
    ],
  },
  {
    key: 'flowFormingProcess',
    type: 'select',
    label: t('Flow-forming process', '旋压工艺', 'กระบวนการขึ้นรูปด้วยการปั่น', 'عملية التشكيل بالتدوير'),
    group: GROUP.performance,
    required: true,
    filterable: true,
    highlight: false,
    options: [
      {
        value: 'lightweight',
        label: t('Lightweight flow-forming', '轻量化旋压', 'ขึ้นรูปแบบเบา', 'تشكيل بالتدوير خفيف الوزن'),
      },
      {
        value: 'reinforced',
        label: t('Reinforced flow-forming', '强化旋压', 'ขึ้นรูปเสริมความแข็งแรง', 'تشكيل بالتدوير معزز'),
      },
    ],
  },
]

const categoryContent = {
  'forged-wheels': {
    en: {
      name: 'Forged Wheels',
      description:
        'Forged aluminum alloy wheels with high strength and low weight. Parameters cover size, PCD, center bore, center cap, weight, offset, load rating, material and forging process.',
    },
    zh: {
      name: '锻造轮毂',
      description:
        '锻造铝合金轮毂，强度高、重量轻。参数覆盖尺寸（直径 × J 值）、PCD、中心孔、中心盖、重量、ET、载荷、材质与锻造工艺。',
    },
    th: {
      name: 'ล้อ forged',
      description:
        'ล้ออะลูมิเนียมอัลลอยด์แบบตีขึ้นรูป มีความแข็งแรงสูงและน้ำหนักเบา พารามิเตอร์ครอบคลุมขนาด PCD รูกลาง ฝาครอบกลาง น้ำหนัก ออฟเซต พิกัดน้ำหนัก วัสดุ และกระบวนการตีขึ้นรูป',
    },
    ar: {
      name: 'عجلات مطروقة',
      description:
        'عجلات من سبائك الألمنيوم المطروق تتميز بقوة عالية ووزن خفيف. تشمل المعلمات المقاس وPCD وفتحة المركز وغطاء المركز والوزن والإزاحة والحمولة والمادة وعملية الطرق.',
    },
  },
  'flow-formed-wheels': {
    en: {
      name: 'Flow-Formed Wheels',
      description:
        'Flow-formed aluminum alloy wheels balancing lightweight performance and cost. Parameters cover size, PCD, center bore, center cap, weight, offset, load rating, material and flow-forming process.',
    },
    zh: {
      name: '旋压轮毂',
      description:
        '旋压成型铝合金轮毂，兼顾轻量化与成本。参数覆盖尺寸（直径 × J 值）、PCD、中心孔、中心盖、重量、ET、载荷、材质与旋压工艺。',
    },
    th: {
      name: 'ล้อขึ้นรูปด้วยการปั่น',
      description:
        'ล้ออะลูมิเนียมอัลลอยด์ขึ้นรูปด้วยการปั่น สมดุลระหว่างน้ำหนักเบาและต้นทุน พารามิเตอร์ครอบคลุมขนาด PCD รูกลาง ฝาครอบกลาง น้ำหนัก ออฟเซต พิกัดน้ำหนัก วัสดุ และกระบวนการขึ้นรูป',
    },
    ar: {
      name: 'عجلات مشكّلة بالتدوير',
      description:
        'عجلات من سبائك الألمنيوم مشكّلة بالتدوير توازن بين خفة الوزن والتكلفة. تشمل المعلمات المقاس وPCD وفتحة المركز وغطاء المركز والوزن والإزاحة والحمولة والمادة وعملية التشكيل بالتدوير.',
    },
  },
} satisfies Record<string, Record<LocaleCode, { name: string; description: string }>>

const categorySpecs: Record<string, AttributeSpec[]> = {
  'forged-wheels': forgedAttributes,
  'flow-formed-wheels': flowFormedAttributes,
}

const finishSwatches: Record<string, string> = {
  'brushed-grey': '#8a8f98',
  'matte-black': '#1f2937',
  'gloss-black': '#111827',
  bronze: '#b45309',
  gold: '#c9a227',
}

function buildVariants(locale: LocaleCode, diameters: string[]): string {
  const copy = {
    en: { holes: 'Hole', diameter: 'Diameter', color: 'Color' },
    zh: { holes: '孔数', diameter: '直径', color: '颜色' },
    th: { holes: 'จำนวนรู', diameter: 'เส้นผ่านศูนย์กลาง', color: 'สี' },
    ar: { holes: 'عدد الثقوب', diameter: 'القطر', color: 'اللون' },
  }[locale]

  return JSON.stringify([
    {
      key: 'holes',
      label: copy.holes,
      display: 'buttons',
      options: ['5', '4', '6'].map((value) => ({ label: value })),
    },
    {
      key: 'diameter',
      label: copy.diameter,
      display: 'buttons',
      options: diameters.map((value) => ({ label: `${value}"` })),
    },
    {
      key: 'color',
      label: copy.color,
      display: 'swatches',
      options: finishValues.map((value, index) => ({
        label: finishLabels[index][locale],
        swatch: finishSwatches[value],
      })),
    },
  ])
}

const wheelProducts = {
  'FW-19': {
    slug: 'fw-19-forged-wheel',
    categorySlug: 'forged-wheels',
    priceMin: 120,
    priceMax: 425,
    moq: 4,
    soldCount: 18,
    diameters: ['19', '20', '21', '22'],
    attributeValues: {
      diameter: '19',
      widthJ: '8.5J',
      pcd: '5×114.3',
      centerBore: '73.1',
      centerCap: '67.1 mm OEM cap',
      weight: '8.6',
      offset: '35',
      loadRating: '850',
      finish: 'brushed-grey',
      origin: 'Zhejiang, China',
      material: '6061-t6',
      forgingProcess: 'monoblock',
    },
    content: {
      en: {
        name: 'FW-19 Forged Wheel',
        description:
          '19" × 8.5J monoblock forged aluminum wheel with 5×114.3 PCD, 73.1 mm center bore, 67.1 mm center cap and 8.6 kg weight. Select hole count, diameter and color options.',
        keywords: 'forged wheel, alloy wheel, monoblock wheel, automotive rim, custom wheel',
        applications: 'passenger cars, performance tuning, motorsport, aftermarket',
        leadTime: '12–20 days',
      },
      zh: {
        name: 'FW-19 锻造轮毂',
        description:
          '19 英寸 × 8.5J 单片锻造铝合金轮毂，PCD 5×114.3、中心孔 73.1 mm、中心盖 67.1 mm，重量 8.6 kg。支持孔数、直径与颜色选配。',
        keywords: '锻造轮毂, 铝合金轮毂, 汽车轮圈, 改装轮毂, 定制轮毂',
        applications: '乘用车, 性能改装, 赛车运动, 售后市场',
        leadTime: '12–20 天',
      },
      th: {
        name: 'FW-19 ล้อ forged',
        description:
          'ล้ออะลูมิเนียมตีขึ้นรูปชิ้นเดียวขนาด 19 นิ้ว × 8.5J พร้อม PCD 5×114.3 รูกลาง 73.1 มม. ฝาครอบกลาง 67.1 มม. น้ำหนัก 8.6 กก. รองรับการเลือกจำนวนรู ขนาด และสี',
        keywords: 'ล้อ forged, ล้ออลูมิเนียม, ขอบล้อรถยนต์, ล้อแต่ง, ล้อสั่งทำ',
        applications: 'รถยนต์นั่ง, ปรับแต่งสมรรถนะ, มอเตอร์สปอร์ต, ตลาดอะไหล่',
        leadTime: '12–20 วัน',
      },
      ar: {
        name: 'FW-19 عجلة مطروقة',
        description:
          'عجلة ألمنيوم مطروقة قطعة واحدة بمقاس 19 بوصة × 8.5J مع PCD 5×114.3 وفتحة مركز 73.1 مم وغطاء مركز 67.1 مم ووزن 8.6 كجم. اختر عدد الثقوب والقطر واللون.',
        keywords: 'عجلات مطروقة, جنوط ألومنيوم, إطارات سيارات, عجلات معدلة, عجلات مخصصة',
        applications: 'سيارات الركاب, تعديل الأداء, رياضة السيارات, سوق ما بعد البيع',
        leadTime: '12–20 يومًا',
      },
    },
  },
  'FF-18': {
    slug: 'ff-18-flow-formed-wheel',
    categorySlug: 'flow-formed-wheels',
    priceMin: 95,
    priceMax: 320,
    moq: 4,
    soldCount: 31,
    diameters: ['18', '19', '20'],
    attributeValues: {
      diameter: '18',
      widthJ: '8J',
      pcd: '5×112',
      centerBore: '66.6',
      centerCap: '66.6 mm OEM cap',
      weight: '9.4',
      offset: '42',
      loadRating: '780',
      finish: 'matte-black',
      origin: 'Zhejiang, China',
      material: 'a356',
      flowFormingProcess: 'lightweight',
    },
    content: {
      en: {
        name: 'FF-18 Flow-Formed Wheel',
        description:
          '18" × 8J lightweight flow-formed aluminum wheel with 5×112 PCD, 66.6 mm center bore, 66.6 mm center cap and 9.4 kg weight. Balanced for daily and performance use.',
        keywords: 'flow formed wheel, alloy wheel, lightweight rim, automotive wheel, custom wheel',
        applications: 'passenger cars, daily driving, performance tuning, aftermarket',
        leadTime: '10–18 days',
      },
      zh: {
        name: 'FF-18 旋压轮毂',
        description:
          '18 英寸 × 8J 轻量化旋压铝合金轮毂，PCD 5×112、中心孔 66.6 mm、中心盖 66.6 mm，重量 9.4 kg。兼顾日常驾驶与性能改装。',
        keywords: '旋压轮毂, 铝合金轮圈, 轻量化轮毂, 汽车轮毂, 定制轮圈',
        applications: '乘用车, 日常驾驶, 性能改装, 售后市场',
        leadTime: '10–18 天',
      },
      th: {
        name: 'FF-18 ล้อขึ้นรูปด้วยการปั่น',
        description:
          'ล้ออะลูมิเนียมขึ้นรูปด้วยการปั่นน้ำหนักเบาขนาด 18 นิ้ว × 8J พร้อม PCD 5×112 รูกลาง 66.6 มม. ฝาครอบกลาง 66.6 มม. น้ำหนัก 9.4 กก. เหมาะกับการขับขี่ประจำวันและปรับแต่งสมรรถนะ',
        keywords: 'ล้อขึ้นรูปด้วยการปั่น, ล้ออลูมิเนียม, ล้อน้ำหนักเบา, ล้อรถยนต์, ล้อสั่งทำ',
        applications: 'รถยนต์นั่ง, ขับขี่ประจำวัน, ปรับแต่งสมรรถนะ, ตลาดอะไหล่',
        leadTime: '10–18 วัน',
      },
      ar: {
        name: 'FF-18 عجلة مشكّلة بالتدوير',
        description:
          'عجلة ألمنيوم خفيفة مشكّلة بالتدوير بمقاس 18 بوصة × 8J مع PCD 5×112 وفتحة مركز 66.6 مم وغطاء مركز 66.6 مم ووزن 9.4 كجم. متوازنة للقيادة اليومية وتعديل الأداء.',
        keywords: 'عجلات مشكّلة بالتدوير, جنوط ألومنيوم, عجلات خفيفة, عجلات سيارات, عجلات مخصصة',
        applications: 'سيارات الركاب, القيادة اليومية, تعديل الأداء, سوق ما بعد البيع',
        leadTime: '10–18 يومًا',
      },
    },
  },
} satisfies Record<
  string,
  {
    slug: string
    categorySlug: string
    priceMin: number
    priceMax: number
    moq: number
    soldCount: number
    diameters: string[]
    attributeValues: Record<string, string>
    content: Record<LocaleCode, Record<string, string>>
  }
>

function localizedAttributes(specs: AttributeSpec[], locale: LocaleCode) {
  return specs.map((spec) => ({
    key: spec.key,
    type: spec.type,
    unit: spec.unit ?? null,
    label: spec.label[locale],
    group: spec.group[locale],
    highlight: Boolean(spec.highlight),
    required: Boolean(spec.required),
    filterable: Boolean(spec.filterable),
    helpText: spec.helpText ? spec.helpText[locale] : null,
    ...(spec.options
      ? {
          options: spec.options.map((option) => ({
            value: option.value,
            label: option.label[locale],
          })),
        }
      : {}),
  }))
}

async function upsertCategory(
  payload: Awaited<ReturnType<typeof getPayload>>,
  slug: string,
): Promise<number> {
  const specs = categorySpecs[slug]
  const content = categoryContent[slug as keyof typeof categoryContent]
  const existing = await payload.find({
    collection: 'product-categories',
    where: { slug: { equals: slug } },
    limit: 1,
    locale: 'en',
    depth: 0,
  })

  let id = existing.docs[0]?.id
  if (!id) {
    const created = await payload.create({
      collection: 'product-categories',
      locale: 'en',
      data: {
        slug,
        name: content.en.name,
        description: content.en.description,
        attributes: localizedAttributes(specs, 'en'),
      },
    })
    id = created.id
    payload.logger.info(`Created product category ${slug} (${id})`)
  } else {
    await payload.update({
      collection: 'product-categories',
      id,
      locale: 'en',
      data: {
        slug,
        name: content.en.name,
        description: content.en.description,
      },
    })
  }

  for (const locale of locales) {
    const current = await payload.findByID({
      collection: 'product-categories',
      id,
      locale: 'en',
      depth: 0,
    })
    const currentRows = current.attributes ?? []
    const attributes = specs.map((spec, index) => {
      const row = currentRows[index]
      return {
        ...(row?.id ? { id: row.id } : {}),
        key: spec.key,
        type: spec.type,
        unit: spec.unit ?? null,
        label: spec.label[locale],
        group: spec.group[locale],
        highlight: Boolean(spec.highlight),
        required: Boolean(spec.required),
        filterable: Boolean(spec.filterable),
        helpText: spec.helpText ? spec.helpText[locale] : null,
        ...(spec.options
          ? {
              options: spec.options.map((option, optionIndex) => {
                const optionRow = row?.options?.[optionIndex]
                return {
                  ...(optionRow?.id ? { id: optionRow.id } : {}),
                  value: option.value,
                  label: option.label[locale],
                }
              }),
            }
          : { options: null }),
      }
    })

    await payload.update({
      collection: 'product-categories',
      id,
      locale,
      data: {
        slug,
        name: content[locale].name,
        description: content[locale].description,
        attributes,
      },
    })
  }

  return id
}

async function upsertWheelProduct(
  payload: Awaited<ReturnType<typeof getPayload>>,
  model: keyof typeof wheelProducts,
  categoryId: number,
  imageId: number,
  galleryIds: number[],
) {
  const entry = wheelProducts[model]
  const existing = await payload.find({
    collection: 'products',
    where: { model: { equals: model } },
    limit: 1,
    locale: 'en',
    depth: 0,
  })

  const baseData = {
    model,
    slug: entry.slug,
    category: categoryId,
    priceMin: entry.priceMin,
    priceMax: entry.priceMax,
    moq: entry.moq,
    soldCount: entry.soldCount,
    image: imageId,
    gallery: galleryIds,
    attributeValues: entry.attributeValues,
  }

  let id = existing.docs[0]?.id
  if (!id) {
    const created = await payload.create({
      collection: 'products',
      locale: 'en',
      data: {
        ...baseData,
        ...entry.content.en,
        variants: buildVariants('en', entry.diameters),
        specs: '[]',
        customizations: JSON.stringify([
          {
            label: 'Custom center cap logo',
            price: '+$8',
            note: 'Minimum order 4 pieces',
          },
          {
            label: 'Custom finish / color',
            price: '+$15',
            note: 'Minimum order 4 pieces',
          },
        ]),
      },
    })
    id = created.id
    payload.logger.info(`Created wheel product ${model} (${id})`)
  } else {
    await payload.update({
      collection: 'products',
      id,
      locale: 'en',
      data: {
        ...baseData,
        ...entry.content.en,
        variants: buildVariants('en', entry.diameters),
        specs: '[]',
      },
    })
  }

  const customizations = {
    en: [
      { label: 'Custom center cap logo', price: '+$8', note: 'Minimum order 4 pieces' },
      { label: 'Custom finish / color', price: '+$15', note: 'Minimum order 4 pieces' },
    ],
    zh: [
      { label: '定制中心盖 Logo', price: '+$8', note: '起订 4 件' },
      { label: '定制表面颜色', price: '+$15', note: '起订 4 件' },
    ],
    th: [
      { label: 'โลโก้ฝาครอบกลางแบบกำหนดเอง', price: '+$8', note: 'ขั้นต่ำ 4 ชิ้น' },
      { label: 'สี / การเคลือบผิวแบบกำหนดเอง', price: '+$15', note: 'ขั้นต่ำ 4 ชิ้น' },
    ],
    ar: [
      { label: 'شعار غطاء المركز حسب الطلب', price: '+$8', note: 'الحد الأدنى 4 قطع' },
      { label: 'لون / تشطيب مخصص', price: '+$15', note: 'الحد الأدنى 4 قطع' },
    ],
  }

  for (const locale of locales) {
    await payload.update({
      collection: 'products',
      id,
      locale,
      data: {
        ...baseData,
        ...entry.content[locale],
        variants: buildVariants(locale, entry.diameters),
        specs: '[]',
        customizations: JSON.stringify(customizations[locale]),
      },
    })
  }

  return id
}

async function main() {
  const payload = await getPayload({ config })

  const forgedCategoryId = await upsertCategory(payload, 'forged-wheels')
  const flowFormedCategoryId = await upsertCategory(payload, 'flow-formed-wheels')

  const mediaResult = await payload.find({
    collection: 'media',
    limit: 100,
    depth: 0,
    sort: 'id',
  })
  const abstractMedia = mediaResult.docs.filter(
    (doc) => typeof doc.filename === 'string' && doc.filename.startsWith('image-'),
  )
  const mediaIds = (abstractMedia.length ? abstractMedia : mediaResult.docs).map((doc) => doc.id)
  if (mediaIds.length < 4) throw new Error('Need at least 4 media items for wheel example images')

  const fwId = await upsertWheelProduct(
    payload,
    'FW-19',
    forgedCategoryId,
    mediaIds[0],
    [mediaIds[1], mediaIds[2], mediaIds[3]],
  )
  const ffId = await upsertWheelProduct(
    payload,
    'FF-18',
    flowFormedCategoryId,
    mediaIds[1],
    [mediaIds[2], mediaIds[3], mediaIds[0]],
  )

  const verify = await payload.find({
    collection: 'product-categories',
    where: { slug: { in: ['forged-wheels', 'flow-formed-wheels'] } },
    limit: 10,
    depth: 0,
    locale: 'zh',
  })

  console.log(
    JSON.stringify(
      {
        categories: verify.docs.map((category) => ({
          id: category.id,
          slug: category.slug,
          name: category.name,
          attributes: (category.attributes ?? []).map((attribute) => attribute.key),
          adminUrl: `/admin/collections/product-categories/${category.id}`,
        })),
        products: [
          {
            id: fwId,
            model: 'FW-19',
            category: 'forged-wheels',
            adminUrl: `/admin/collections/products/${fwId}`,
            pdp: '/zh/products/fw-19-forged-wheel',
          },
          {
            id: ffId,
            model: 'FF-18',
            category: 'flow-formed-wheels',
            adminUrl: `/admin/collections/products/${ffId}`,
            pdp: '/zh/products/ff-18-flow-formed-wheel',
          },
        ],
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
