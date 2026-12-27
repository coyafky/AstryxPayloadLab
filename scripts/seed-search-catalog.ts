import { getPayload } from 'payload'

import config from '../src/payload.config'

type Locale = 'en' | 'zh' | 'th' | 'ar'

type CatalogEntry = {
  model: string
  locales: Record<
    Locale,
    {
      name: string
      description: string
      keywords: string
      applications: string
    }
  >
}

const baseProductLocaleData: Record<Locale, { keywords: string; applications: string }> = {
  en: {
    keywords: 'astryx, payload cms, starter kit, next.js, demo',
    applications: 'demo storefront, developer training',
  },
  zh: {
    keywords: 'astryx, payload cms, 入门套件, next.js, 演示',
    applications: '演示站点, 开发者培训',
  },
  th: {
    keywords: 'astryx, payload cms, ชุดเริ่มต้น, next.js, เดโม',
    applications: 'เดโมเว็บไซต์, อบรมนักพัฒนา',
  },
  ar: {
    keywords: 'astryx, payload cms, حزمة بداية, next.js, تجريبي',
    applications: 'موقع تجريبي, تدريب المطورين',
  },
}

const catalog: CatalogEntry[] = [
  {
    model: 'PX-200',
    locales: {
      en: {
        name: 'PX-200 Industrial Centrifugal Pump',
        description: 'Single-stage stainless steel centrifugal pump for clean water and chemical transfer.',
        keywords: 'centrifugal pump, stainless steel, chemical pump, transfer pump, end suction',
        applications: 'water treatment, chemical processing, food and beverage',
      },
      zh: {
        name: 'PX-200 工业离心泵',
        description: '单级不锈钢离心泵，适用于清水与化工介质输送。',
        keywords: '离心泵, 不锈钢, 化工泵, 输送泵, 端吸泵',
        applications: '水处理, 化工生产, 食品饮料',
      },
      th: {
        name: 'PX-200 ปั๊มแรงเหวี่ยงอุตสาหกรรม',
        description: 'ปั๊มแรงเหวี่ยงสแตนเลสแบบขั้นเดียว สำหรับส่งน้ำสะอาดและสารเคมี',
        keywords: 'ปั๊มแรงเหวี่ยง, สแตนเลส, ปั๊มเคมี, ปั๊มส่งของเหลว, ปั๊มปลายดูด',
        applications: 'การบำบัดน้ำ, อุตสาหกรรมเคมี, อาหารและเครื่องดื่ม',
      },
      ar: {
        name: 'PX-200 مضخة طرد مركزي صناعية',
        description: 'مضخة طرد مركزي من الفولاذ المقاوم للصدأ بمرحلة واحدة لنقل المياه النظيفة والمواد الكيميائية.',
        keywords: 'مضخة طرد مركزي, فولاذ مقاوم للصدأ, مضخة كيميائية, مضخة نقل, مضخة نهاية الشفط',
        applications: 'معالجة المياه, الصناعات الكيميائية, الأغذية والمشروبات',
      },
    },
  },
  {
    model: 'VF-150',
    locales: {
      en: {
        name: 'VF-150 Sanitary Stainless Steel Ball Valve',
        description: 'Flanged ball valve for sanitary process lines and hygienic liquid transfer.',
        keywords: 'ball valve, stainless steel valve, flanged valve, PN16, sanitary',
        applications: 'food processing, pharmaceutical, water treatment',
      },
      zh: {
        name: 'VF-150 卫生级不锈钢球阀',
        description: '法兰式球阀，适用于食品、制药等卫生级工艺管路。',
        keywords: '球阀, 不锈钢阀门, 法兰球阀, PN16, 卫生级',
        applications: '食品加工, 制药, 水处理',
      },
      th: {
        name: 'VF-150 วาล์วบอลสแตนเลสแบบสุขาภิบาล',
        description: 'วาล์วบอลแบบหน้าแปลนสำหรับระบบสุขาภิบาลและของเหลวในกระบวนการผลิต',
        keywords: 'วาล์วบอล, วาล์วสแตนเลส, วาล์วหน้าแปลน, PN16, สุขาภิบาล',
        applications: 'การแปรรูปอาหาร, เภสัชกรรม, การบำบัดน้ำ',
      },
      ar: {
        name: 'VF-150 صمام كرة من الفولاذ المقاوم للصدأ',
        description: 'صمام كرة بفلنجات للأنظمة الصحية ونقل السوائل في خطوط المعالجة.',
        keywords: 'صمام كرة, صمام فولاذ مقاوم للصدأ, فلنجة, PN16, صحي',
        applications: 'تصنيع الأغذية, الأدوية, معالجة المياه',
      },
    },
  },
  {
    model: 'IE4-75',
    locales: {
      en: {
        name: 'IE4-75 Electric Motor 7.5 kW',
        description: 'High-efficiency three-phase IE4 motor ready for VFD operation.',
        keywords: 'electric motor, IE4, three phase, VFD ready, energy saving',
        applications: 'pumps and blowers, conveyors, packaging lines',
      },
      zh: {
        name: 'IE4-75 IE4 高效电机 7.5 kW',
        description: '三相 IE4 高效电机，支持变频器 VFD 驱动。',
        keywords: '电机, IE4, 三相电机, 支持 VFD, 节能',
        applications: '泵与风机, 输送线, 包装线',
      },
      th: {
        name: 'IE4-75 มอเตอร์ไฟฟ้า 7.5 กิโลวัตต์',
        description: 'มอเตอร์ไฟฟ้า 3 เฟสประสิทธิภาพสูง IE4 พร้อมรองรับอินเวอร์เตอร์ VFD',
        keywords: 'มอเตอร์ไฟฟ้า, IE4, สามเฟส, รองรับ VFD, ประหยัดพลังงาน',
        applications: 'ปั๊มและblower, สายพานลำเลียง, สายการบรรจุ',
      },
      ar: {
        name: 'IE4-75 محرك كهربائي 7.5 كيلوواط',
        description: 'محرك كهربائي ثلاثي الطور عالي الكفاءة IE4 جاهز لمغير التردد VFD.',
        keywords: 'محرك كهربائي, IE4, ثلاثي الطور, جاهز لـ VFD, موفر للطاقة',
        applications: 'المضخات والمنفاخات, السيور الناقلة, خطوط التعبئة',
      },
    },
  },
  {
    model: 'OEM-KIT',
    locales: {
      en: {
        name: 'OEM-KIT Custom OEM / ODM Tooling Kit',
        description: 'Private-label manufacturing solution from tooling and packaging to rapid sampling.',
        keywords: 'OEM, ODM, private label, tooling, packaging, sampling',
        applications: 'distributor brands, private label programs, new product launch',
      },
      zh: {
        name: 'OEM-KIT OEM / ODM 定制套件',
        description: '支持贴牌生产、模具开发、包装定制与快速打样。',
        keywords: 'OEM, ODM, 贴牌, 模具, 包装定制, 打样',
        applications: '经销商品牌, 贴牌项目, 新品发布',
      },
      th: {
        name: 'OEM-KIT ชุดเครื่องมือผลิต OEM / ODM',
        description: 'โซลูชันการผลิตฉลากเฉพาะ ตั้งแต่แม่พิมพ์ บรรจุภัณฑ์ ไปจนถึงการสุ่มตัวอย่าง',
        keywords: 'OEM, ODM, ฉลากเฉพาะ, แม่พิมพ์, บรรจุภัณฑ์, ตัวอย่าง',
        applications: 'แบรนด์ตัวแทนจำหน่าย, โครงการฉลากเฉพาะ, การเปิดตัวสินค้าใหม่',
      },
      ar: {
        name: 'OEM-KIT عدة أدوات تصنيع OEM / ODM',
        description: 'حل تصنيع بعلامة خاصة يشمل القوالب والتغليف وإنتاج العينات.',
        keywords: 'OEM, ODM, علامة خاصة, قوالب, تغليف, عينات',
        applications: 'علامات الموزعين, برامج العلامة الخاصة, إطلاق منتجات جديدة',
      },
    },
  },
  {
    model: 'PT-500',
    locales: {
      en: {
        name: 'PT-500 Industrial Pressure Transmitter',
        description: '4-20mA industrial pressure sensor with IP67 protection and stainless diaphragm.',
        keywords: 'pressure sensor, 4-20mA, IP67, stainless diaphragm, process control',
        applications: 'process control, HVAC systems, water treatment',
      },
      zh: {
        name: 'PT-500 压力变送器',
        description: '4-20mA 工业压力变送器，IP67 防护，不锈钢膜片。',
        keywords: '压力传感器, 4-20mA, IP67, 不锈钢膜片, 过程控制',
        applications: '过程控制, 暖通空调, 水处理',
      },
      th: {
        name: 'PT-500 ทรานสมิตเตอร์วัดความดัน',
        description: 'เซ็นเซอร์ความดันอุตสาหกรรม เอาต์พุต 4-20mA กันน้ำ IP67 พร้อมไดอะแฟรมสแตนเลส',
        keywords: 'เซ็นเซอร์ความดัน, 4-20mA, IP67, ไดอะแฟรมสแตนเลส, ควบคุมกระบวนการ',
        applications: 'ควบคุมกระบวนการ, ระบบ HVAC, การบำบัดน้ำ',
      },
      ar: {
        name: 'PT-500 مرسل ضغط صناعي',
        description: 'حساس ضغط صناعي بإخراج 4-20mA وحماية IP67 مع غشاء من الفولاذ المقاوم للصدأ.',
        keywords: 'حساس ضغط, 4-20mA, IP67, غشاء فولاذي, التحكم في العمليات',
        applications: 'التحكم في العمليات, أنظمة التكييف HVAC, معالجة المياه',
      },
    },
  },
  {
    model: 'AU-80',
    locales: {
      en: {
        name: 'AU-80 Industrial Automation Control Panel',
        description: 'Custom PLC / HMI / VFD control cabinet with IP54 protection for production lines.',
        keywords: 'PLC, HMI, VFD cabinet, control panel, IP54, automation',
        applications: 'production lines, water treatment, packaging lines',
      },
      zh: {
        name: 'AU-80 工业自动化控制柜',
        description: '支持 PLC / HMI / VFD 的定制控制柜，IP54 防护，适用于产线。',
        keywords: 'PLC, HMI, 变频柜, 控制柜, IP54, 自动化',
        applications: '生产线, 水处理, 包装线',
      },
      th: {
        name: 'AU-80 ตู้ควบคุมระบบอัตโนมัติ',
        description: 'ตู้ควบคุม PLC / HMI / VFD แบบกำหนดเอง ระดับป้องกัน IP54 สำหรับสายการผลิต',
        keywords: 'PLC, HMI, ตู้ VFD, ตู้ควบคุม, IP54, ระบบอัตโนมัติ',
        applications: 'สายการผลิต, การบำบัดน้ำ, สายการบรรจุ',
      },
      ar: {
        name: 'AU-80 لوحة تحكم أتمتة صناعية',
        description: 'لوحة تحكم مخصصة PLC / HMI / VFD بحماية IP54 لخطوط الإنتاج.',
        keywords: 'PLC, HMI, خزانة VFD, لوحة تحكم, IP54, أتمتة',
        applications: 'خطوط الإنتاج, معالجة المياه, خطوط التعبئة',
      },
    },
  },
]


type PdpMeta = {
  slug: string
  priceMin: number
  priceMax: number
  moq: number
  soldCount: number
}

const pdpMeta: Record<string, PdpMeta> = {
  'LAB-01': {
    slug: 'lab-01-astryx-payload-starter-kit',
    priceMin: 39,
    priceMax: 59,
    moq: 1,
    soldCount: 12,
  },
  'PX-200': {
    slug: 'px-200-industrial-centrifugal-pump',
    priceMin: 120,
    priceMax: 430,
    moq: 4,
    soldCount: 4,
  },
  'VF-150': {
    slug: 'vf-150-sanitary-stainless-steel-ball-valve',
    priceMin: 18,
    priceMax: 65,
    moq: 10,
    soldCount: 28,
  },
  'IE4-75': {
    slug: 'ie4-75-electric-motor-7-5-kw',
    priceMin: 190,
    priceMax: 520,
    moq: 2,
    soldCount: 9,
  },
  'OEM-KIT': {
    slug: 'oem-kit-custom-oem-odm-tooling-kit',
    priceMin: 250,
    priceMax: 980,
    moq: 1,
    soldCount: 6,
  },
  'PT-500': {
    slug: 'pt-500-industrial-pressure-transmitter',
    priceMin: 45,
    priceMax: 120,
    moq: 5,
    soldCount: 17,
  },
  'AU-80': {
    slug: 'au-80-industrial-automation-control-panel',
    priceMin: 680,
    priceMax: 2400,
    moq: 1,
    soldCount: 3,
  },
}

const variantGroupLabels: Record<string, Record<Locale, string>> = {
  edition: { en: 'Edition', zh: '版本', th: 'รุ่น', ar: 'الإصدار' },
  support: { en: 'Support plan', zh: '支持服务', th: 'แผนการสนับสนุน', ar: 'خطة الدعم' },
  flow: { en: 'Flow rate', zh: '流量', th: 'อัตราการไหล', ar: 'معدل التدفق' },
  material: { en: 'Material', zh: '材质', th: 'วัสดุ', ar: 'المادة' },
  finish: { en: 'Finish', zh: '表面处理', th: 'การเคลือบผิว', ar: 'التشطيب' },
  size: { en: 'Size', zh: '尺寸', th: 'ขนาด', ar: 'المقاس' },
  connection: { en: 'Connection', zh: '连接方式', th: 'การเชื่อมต่อ', ar: 'الاتصال' },
  power: { en: 'Power', zh: '功率', th: 'กำลังไฟฟ้า', ar: 'القدرة' },
  mounting: { en: 'Mounting', zh: '安装方式', th: 'การติดตั้ง', ar: 'نمط التركيب' },
  service: { en: 'Service', zh: '服务类型', th: 'ประเภทบริการ', ar: 'الخدمة' },
  packaging: { en: 'Packaging', zh: '包装方式', th: 'บรรจุภัณฑ์', ar: 'التغليف' },
  range: { en: 'Measuring range', zh: '量程', th: 'ช่วงการวัด', ar: 'مدى القياس' },
  output: { en: 'Output signal', zh: '输出信号', th: 'สัญญาณเอาต์พุต', ar: 'إشارة الخرج' },
  control: { en: 'Control configuration', zh: '控制配置', th: 'การกำหนดค่าควบคุม', ar: 'تكوين التحكم' },
  enclosure: { en: 'Enclosure rating', zh: '防护等级', th: 'ระดับการป้องกัน', ar: 'درجة الحماية' },
}

function shared(options: string[]): Record<Locale, string[]> {
  return { en: options, zh: options, th: options, ar: options }
}

type VariantSet = {
  key: string
  display?: 'buttons' | 'swatches'
  options: Record<Locale, string[]>
  swatches?: string[]
}

const finishOptions: Record<Locale, string[]> = {
  en: ['Polished stainless', 'Industrial blue', 'Graphite'],
  zh: ['抛光不锈钢', '工业蓝', '石墨黑'],
  th: ['สแตนเลสขัดเงา', 'สีน้ำเงินอุตสาหกรรม', 'สีแกรไฟต์'],
  ar: ['فولاذ مصقول', 'أزرق صناعي', 'جرافيت'],
}

const variantSets: Record<string, VariantSet[]> = {
  'LAB-01': [
    { key: 'edition', options: shared(['Starter', 'Team']) },
    { key: 'support', options: shared(['Email', 'Priority']) },
  ],
  'PX-200': [
    { key: 'flow', options: shared(['10 m³/h', '25 m³/h', '50 m³/h']) },
    { key: 'material', options: shared(['SS304', 'SS316L']) },
    {
      key: 'finish',
      display: 'swatches',
      options: finishOptions,
      swatches: ['#cbd5e1', '#1d4ed8', '#1f2937'],
    },
  ],
  'VF-150': [
    { key: 'size', options: shared(['DN25', 'DN40', 'DN50']) },
    { key: 'connection', options: shared(['Flange', 'Thread']) },
    { key: 'material', options: shared(['SS304', 'SS316L']) },
  ],
  'IE4-75': [
    { key: 'power', options: shared(['5.5 kW', '7.5 kW', '11 kW']) },
    { key: 'mounting', options: shared(['B3', 'B5']) },
    { key: 'voltage', options: shared(['380 V', '415 V']) },
  ],
  'OEM-KIT': [
    { key: 'service', options: shared(['Design', 'Rapid sampling', 'Turnkey tooling']) },
    { key: 'packaging', options: shared(['Standard export', 'Private label']) },
  ],
  'PT-500': [
    { key: 'range', options: shared(['0–10 bar', '0–25 bar', '0–40 bar']) },
    { key: 'output', options: shared(['4–20 mA', '0–10 V']) },
    { key: 'connection', options: shared(['G1/4', 'G1/2']) },
  ],
  'AU-80': [
    { key: 'control', options: shared(['PLC + HMI', 'VFD cabinet', 'Full line panel']) },
    { key: 'enclosure', options: shared(['IP54', 'IP65']) },
    { key: 'voltage', options: shared(['380 V', '415 V']) },
  ],
}

const voltageLabel: Record<Locale, string> = {
  en: 'Voltage',
  zh: '电压',
  th: 'แรงดันไฟฟ้า',
  ar: 'الجهد',
}

function variantLabel(key: string, locale: Locale): string {
  if (key === 'voltage') return voltageLabel[locale]
  return variantGroupLabels[key]?.[locale] ?? key
}

function buildVariants(model: string, locale: Locale): string {
  const sets = variantSets[model] ?? []
  return JSON.stringify(
    sets.map((group) => ({
      key: group.key,
      label: variantLabel(group.key, locale),
      display: group.display ?? 'buttons',
      options: group.options[locale].map((label, index) => ({
        label,
        ...(group.display === 'swatches' && group.swatches?.[index]
          ? { swatch: group.swatches[index] }
          : {}),
      })),
    })),
  )
}

const specLabels: Record<string, Record<Locale, string>> = {
  model: { en: 'Model', zh: '型号', th: 'รุ่น', ar: 'الطراز' },
  format: { en: 'Format', zh: '形式', th: 'รูปแบบ', ar: 'الصيغة' },
  stack: { en: 'Technology stack', zh: '技术栈', th: 'สแตกเทคโนโลยี', ar: 'التقنيات' },
  license: { en: 'License', zh: '许可', th: 'สิทธิ์การใช้งาน', ar: 'الترخيص' },
  warranty: { en: 'Warranty', zh: '质保', th: 'การรับประกัน', ar: 'الضمان' },
  material: { en: 'Material', zh: '材质', th: 'วัสดุ', ar: 'المادة' },
  flowRate: { en: 'Flow rate', zh: '流量', th: 'อัตราการไหล', ar: 'معدل التدفق' },
  power: { en: 'Power', zh: '功率', th: 'กำลังไฟฟ้า', ar: 'القدرة' },
  efficiency: { en: 'Efficiency class', zh: '能效等级', th: 'ระดับประสิทธิภาพ', ar: 'فئة الكفاءة' },
  voltage: { en: 'Voltage', zh: '电压', th: 'แรงดันไฟฟ้า', ar: 'الجهد' },
  protection: { en: 'Protection', zh: '防护等级', th: 'ระดับการป้องกัน', ar: 'درجة الحماية' },
  mounting: { en: 'Mounting', zh: '安装方式', th: 'การติดตั้ง', ar: 'نمط التركيب' },
  service: { en: 'Service', zh: '服务', th: 'บริการ', ar: 'الخدمة' },
  leadTime: { en: 'Lead time', zh: '交期', th: 'ระยะเวลาส่งมอบ', ar: 'مدة التسليم' },
  packaging: { en: 'Packaging', zh: '包装', th: 'บรรจุภัณฑ์', ar: 'التغليف' },
  range: { en: 'Measuring range', zh: '量程', th: 'ช่วงการวัด', ar: 'مدى القياس' },
  output: { en: 'Output signal', zh: '输出信号', th: 'สัญญาณเอาต์พุต', ar: 'إشارة الخرج' },
  connection: { en: 'Connection', zh: '连接方式', th: 'การเชื่อมต่อ', ar: 'الاتصال' },
  control: { en: 'Control configuration', zh: '控制配置', th: 'การกำหนดค่าควบคุม', ar: 'تكوين التحكم' },
  certification: { en: 'Certification', zh: '认证', th: 'การรับรอง', ar: 'الشهادات' },
}

const specSets: Record<string, Array<[string, string]>> = {
  'LAB-01': [
    ['model', 'LAB-01'],
    ['format', 'Next.js + Payload starter kit'],
    ['stack', 'Astryx 0.7.35'],
    ['license', 'Demo'],
    ['warranty', 'N/A'],
  ],
  'PX-200': [
    ['model', 'PX-200'],
    ['material', 'SS304 / SS316L'],
    ['flowRate', '10 / 25 / 50 m³/h'],
    ['protection', 'IP55'],
    ['certification', 'CE, ISO 9906'],
    ['warranty', '12 months'],
  ],
  'VF-150': [
    ['model', 'VF-150'],
    ['size', 'DN25 / DN40 / DN50'],
    ['material', 'SS304 / SS316L'],
    ['connection', 'Flange / Thread'],
    ['certification', 'CE, FDA-compliant seals'],
    ['warranty', '12 months'],
  ],
  'IE4-75': [
    ['model', 'IE4-75'],
    ['power', '5.5 / 7.5 / 11 kW'],
    ['efficiency', 'IE4'],
    ['voltage', '380 / 415 V'],
    ['protection', 'IP55'],
    ['warranty', '18 months'],
  ],
  'OEM-KIT': [
    ['model', 'OEM-KIT'],
    ['service', 'Design / Rapid sampling / Tooling'],
    ['leadTime', ''],
    ['packaging', 'Export carton / Pallet'],
    ['warranty', '12 months'],
  ],
  'PT-500': [
    ['model', 'PT-500'],
    ['range', '0–10 / 0–25 / 0–40 bar'],
    ['output', '4–20 mA / 0–10 V'],
    ['protection', 'IP67'],
    ['connection', 'G1/4 / G1/2'],
    ['warranty', '24 months'],
  ],
  'AU-80': [
    ['model', 'AU-80'],
    ['control', 'PLC + HMI / VFD / Full line'],
    ['enclosure', 'IP54 / IP65'],
    ['voltage', '380 / 415 V'],
    ['certification', 'CE, UL components'],
    ['warranty', '12 months'],
  ],
}

// Some spec keys reuse labels that also exist as variant-group labels.
specLabels.size = { en: 'Size', zh: '尺寸', th: 'ขนาด', ar: 'المقاس' }
specLabels.enclosure = { en: 'Enclosure rating', zh: '防护等级', th: 'ระดับการป้องกัน', ar: 'درجة الحماية' }

function buildLeadTime(model: string, locale: Locale): string {
  const days = model === 'OEM-KIT' ? '20–35' : model === 'AU-80' ? '15–25' : '7–15'
  const unit: Record<Locale, string> = { en: 'days', zh: '天', th: 'วัน', ar: 'يومًا' }
  return `${days} ${unit[locale]}`
}

function buildSpecs(model: string, locale: Locale): string {
  const rows = (specSets[model] ?? [['model', model]]).map(([key, value]) => ({
    label: specLabels[key]?.[locale] ?? key,
    value: key === 'leadTime' ? buildLeadTime(model, locale) : value,
  }))
  return JSON.stringify(rows)
}

const customizationLabels: Record<
  Locale,
  {
    logo: string
    packaging: string
    docs: string
    minOrder: string
    pieces: string
    included: string
  }
> = {
  en: {
    logo: 'Custom logo & nameplate',
    packaging: 'Custom packaging',
    docs: 'Private label documentation',
    minOrder: 'Min. order',
    pieces: 'pieces',
    included: 'Included',
  },
  zh: {
    logo: '定制 Logo 与铭牌',
    packaging: '定制包装',
    docs: '贴牌资料与说明书',
    minOrder: '起订量',
    pieces: '件',
    included: '已包含',
  },
  th: {
    logo: 'โลโก้และป้ายชื่อแบบกำหนดเอง',
    packaging: 'บรรจุภัณฑ์แบบกำหนดเอง',
    docs: 'เอกสารฉลากเฉพาะ',
    minOrder: 'ขั้นต่ำ',
    pieces: 'ชิ้น',
    included: 'รวมแล้ว',
  },
  ar: {
    logo: 'شعار ولوحة بيانات مخصصة',
    packaging: 'تغليف مخصص',
    docs: 'وثائق العلامة الخاصة',
    minOrder: 'الحد الأدنى',
    pieces: 'قطعة',
    included: 'مشمول',
  },
}

function buildCustomizations(moq: number, locale: Locale): string {
  const t = customizationLabels[locale]
  return JSON.stringify([
    {
      label: t.logo,
      price: '+$0',
      note: `${t.minOrder} ${moq} ${t.pieces}`,
    },
    {
      label: t.packaging,
      price: '+$1/pc',
      note: `${t.minOrder} ${Math.max(moq, 50)} ${t.pieces}`,
    },
    {
      label: t.docs,
      price: '+$0',
      note: t.included,
    },
  ])
}

const locales: Locale[] = ['en', 'zh', 'th', 'ar']

const payload = await getPayload({ config })

const mediaResult = await payload.find({
  collection: 'media',
  limit: 50,
  depth: 0,
  sort: 'id',
})
const abstractMedia = mediaResult.docs.filter(
  (doc) => typeof doc.filename === 'string' && doc.filename.startsWith('image-'),
)
const mediaIds = (abstractMedia.length ? abstractMedia : mediaResult.docs).map((doc) => doc.id)

const existingProducts = await payload.find({
  collection: 'products',
  limit: 200,
  depth: 0,
  locale: 'en',
  sort: 'createdAt',
})

// Tag the original Astryx demo product and seed full PDP metadata.
const baseProduct = existingProducts.docs[0]
if (baseProduct) {
  const meta = pdpMeta['LAB-01']
  const baseImageId =
    baseProduct.image && typeof baseProduct.image === 'object' ? baseProduct.image.id : baseProduct.image
  const gallery = mediaIds.filter((mediaId) => mediaId !== baseImageId).slice(0, 3)
  await payload.update({
    collection: 'products',
    id: baseProduct.id,
    locale: 'en',
    data: {
      model: 'LAB-01',
      ...meta,
      ...(gallery.length ? { gallery } : {}),
    },
  })
  for (const locale of locales) {
    await payload.update({
      collection: 'products',
      id: baseProduct.id,
      locale,
      data: {
        ...baseProductLocaleData[locale],
        leadTime: buildLeadTime('LAB-01', locale),
        variants: buildVariants('LAB-01', locale),
        specs: buildSpecs('LAB-01', locale),
        customizations: buildCustomizations(meta.moq, locale),
      },
    })
  }
  payload.logger.info(`Updated base product ${baseProduct.id} with full PDP metadata`)
}

let mediaCursor = 1
for (const entry of catalog) {
  const meta = pdpMeta[entry.model]
  const existing = await payload.find({
    collection: 'products',
    where: { model: { equals: entry.model } },
    limit: 1,
    depth: 0,
    locale: 'en',
  })

  let id = existing.docs[0]?.id
  if (!id) {
    const imageId = mediaIds.length ? mediaIds[mediaCursor % mediaIds.length] : undefined
    mediaCursor += 1
    const gallery = mediaIds.length
      ? [0, 1, 2].map((offset) => mediaIds[(mediaCursor + offset) % mediaIds.length])
      : []
    const created = await payload.create({
      collection: 'products',
      locale: 'en',
      data: {
        model: entry.model,
        ...meta,
        ...entry.locales.en,
        leadTime: buildLeadTime(entry.model, 'en'),
        variants: buildVariants(entry.model, 'en'),
        specs: buildSpecs(entry.model, 'en'),
        customizations: buildCustomizations(meta.moq, 'en'),
        ...(imageId ? { image: imageId } : {}),
        ...(gallery.length ? { gallery } : {}),
      },
    })
    id = created.id
    payload.logger.info(`Created product ${entry.model} (${id})`)
  }

  for (const locale of locales) {
    await payload.update({
      collection: 'products',
      id,
      locale,
      data: {
        model: entry.model,
        ...meta,
        ...entry.locales[locale],
        leadTime: buildLeadTime(entry.model, locale),
        variants: buildVariants(entry.model, locale),
        specs: buildSpecs(entry.model, locale),
        customizations: buildCustomizations(meta.moq, locale),
      },
    })
  }
}

const finalProducts = await payload.find({
  collection: 'products',
  limit: 200,
  depth: 1,
  locale: 'en',
  sort: 'createdAt',
})
console.log(
  JSON.stringify(
    finalProducts.docs.map((product) => ({
      id: product.id,
      model: product.model,
      slug: product.slug,
      name: product.name,
      image: product.image && typeof product.image === 'object' ? product.image.id : product.image,
    })),
    null,
    2,
  ),
)
process.exit(0)
