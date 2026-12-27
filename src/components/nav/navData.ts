import type { Locale } from '@/utilities/locales'

export type NavIconName =
  | 'pump'
  | 'valve'
  | 'motor'
  | 'custom'
  | 'factory'
  | 'shield'
  | 'test'
  | 'rnd'
  | 'shipping'
  | 'case'
  | 'faq'
  | 'quote'

export type NavItem = {
  title: string
  description: string
  href: string
  icon: NavIconName
}

export type NavGroup = {
  id: 'products' | 'factory' | 'resources'
  label: string
  items: NavItem[]
  featured: {
    title: string
    description: string
    linkLabel: string
    linkHref: string
  }
}

export type SiteNavData = {
  navLabel: string
  brand: string
  brandTagline: string
  languageLabel: string
  requestQuote: string
  openMenuLabel: string
  groups: NavGroup[]
}

export type NavLabCopy = {
  eyebrow: string
  heading: string
  intro: string
  desktopHint: string
  mobileHint: string
  openLab: string
  startRfq: string
  groupEyebrows: Record<NavGroup['id'], string>
  footerNote: string
  footerRights: string
}

const navData: Record<Locale, SiteNavData> = {
  en: {
    navLabel: 'Main navigation',
    brand: 'Meridian',
    brandTagline: 'B2B Export Demo',
    languageLabel: 'Language',
    requestQuote: 'Request a quote',
    openMenuLabel: 'Open navigation',
    groups: [
      {
        id: 'products',
        label: 'Products',
        items: [
          {
            title: 'Industrial Pumps',
            description: 'Centrifugal, gear and dosing pumps for process lines.',
            href: '#products',
            icon: 'pump',
          },
          {
            title: 'Valves & Fittings',
            description: 'Stainless steel valves, flanges and pipe fittings.',
            href: '#products',
            icon: 'valve',
          },
          {
            title: 'Motors & Drives',
            description: 'IE3/IE4 motors, VFDs and motion control kits.',
            href: '#products',
            icon: 'motor',
          },
          {
            title: 'Custom OEM / ODM',
            description: 'Private-label tooling, packaging and custom specifications.',
            href: '#products',
            icon: 'custom',
          },
        ],
        featured: {
          title: 'Product catalog',
          description: 'Explore the Payload-backed product demo rendered with Astryx cards.',
          linkLabel: 'Browse the lab catalog',
          linkHref: '/astryx-lab',
        },
      },
      {
        id: 'factory',
        label: 'Factory strength',
        items: [
          {
            title: 'Manufacturing Base',
            description: 'Demo profile of production lines, capacity and floor space.',
            href: '#factory',
            icon: 'factory',
          },
          {
            title: 'Quality & Compliance',
            description: 'ISO 9001, CE and RoHS documentation overview.',
            href: '#factory',
            icon: 'shield',
          },
          {
            title: 'Inspection & Testing',
            description: 'In-house lab, pressure tests and pre-shipment checks.',
            href: '#factory',
            icon: 'test',
          },
          {
            title: 'R&D and Tooling',
            description: 'Engineering team, rapid sampling and mold development.',
            href: '#factory',
            icon: 'rnd',
          },
        ],
        featured: {
          title: 'Factory audit ready',
          description: 'A dedicated area for certificates, audit reports and equipment lists.',
          linkLabel: 'See factory details',
          linkHref: '#factory',
        },
      },
      {
        id: 'resources',
        label: 'Resources',
        items: [
          {
            title: 'Shipping & Incoterms',
            description: 'EXW, FOB, CIF and DDP options with consolidated freight.',
            href: '#resources',
            icon: 'shipping',
          },
          {
            title: 'Case Studies',
            description: 'How distributors and OEM brands work with our demo factory.',
            href: '#resources',
            icon: 'case',
          },
          {
            title: 'FAQ',
            description: 'MOQ, sampling, payment terms and warranty answers.',
            href: '#resources',
            icon: 'faq',
          },
          {
            title: 'Request a Quote',
            description: 'Send drawings or specs and get a structured RFQ response.',
            href: '/rfq',
            icon: 'quote',
          },
        ],
        featured: {
          title: 'Need a fast quotation?',
          description: 'Open the four-language RFQ form with product context and Payload storage.',
          linkLabel: 'Start an RFQ',
          linkHref: '/rfq',
        },
      },
    ],
  },
  zh: {
    navLabel: '主导航',
    brand: 'Meridian',
    brandTagline: '外贸 B2B 演示站',
    languageLabel: '语言',
    requestQuote: '获取报价',
    openMenuLabel: '打开导航',
    groups: [
      {
        id: 'products',
        label: '产品分类',
        items: [
          {
            title: '工业泵',
            description: '适用于工艺流程的离心泵、齿轮泵与计量泵。',
            href: '#products',
            icon: 'pump',
          },
          {
            title: '阀门与管件',
            description: '不锈钢阀门、法兰及管道连接件。',
            href: '#products',
            icon: 'valve',
          },
          {
            title: '电机与驱动器',
            description: 'IE3/IE4 电机、变频器与运动控制套件。',
            href: '#products',
            icon: 'motor',
          },
          {
            title: 'OEM / ODM 定制',
            description: '贴牌生产、定制包装与特殊规格开发。',
            href: '#products',
            icon: 'custom',
          },
        ],
        featured: {
          title: '产品目录',
          description: '浏览由 Payload 提供内容、Astryx 卡片渲染的产品示例。',
          linkLabel: '查看实验产品页',
          linkHref: '/astryx-lab',
        },
      },
      {
        id: 'factory',
        label: '工厂实力',
        items: [
          {
            title: '生产基地',
            description: '演示介绍产线配置、产能与厂房面积。',
            href: '#factory',
            icon: 'factory',
          },
          {
            title: '质量与合规',
            description: 'ISO 9001、CE 与 RoHS 资料概览。',
            href: '#factory',
            icon: 'shield',
          },
          {
            title: '检验与测试',
            description: '内部实验室、压力测试与出货前检验。',
            href: '#factory',
            icon: 'test',
          },
          {
            title: '研发与模具',
            description: '工程团队、快速打样与模具开发能力。',
            href: '#factory',
            icon: 'rnd',
          },
        ],
        featured: {
          title: '支持验厂',
          description: '集中展示证书、验厂报告与设备清单的区域。',
          linkLabel: '查看工厂详情',
          linkHref: '#factory',
        },
      },
      {
        id: 'resources',
        label: '资源中心',
        items: [
          {
            title: '物流与贸易条款',
            description: 'EXW、FOB、CIF、DDP 与拼柜运输方案。',
            href: '#resources',
            icon: 'shipping',
          },
          {
            title: '客户案例',
            description: '分销商与 OEM 品牌如何与演示工厂合作。',
            href: '#resources',
            icon: 'case',
          },
          {
            title: '常见问题',
            description: '起订量、打样、付款方式与质保说明。',
            href: '#resources',
            icon: 'faq',
          },
          {
            title: '提交询盘',
            description: '发送图纸或规格，获取结构化 RFQ 响应。',
            href: '/rfq',
            icon: 'quote',
          },
        ],
        featured: {
          title: '需要快速报价？',
          description: '打开四语言 RFQ 表单，自动带入产品上下文并入库 Payload。',
          linkLabel: '开始询盘',
          linkHref: '/rfq',
        },
      },
    ],
  },
  th: {
    navLabel: 'การนำทางหลัก',
    brand: 'Meridian',
    brandTagline: 'เดโมส่งออก B2B',
    languageLabel: 'ภาษา',
    requestQuote: 'ขอใบเสนอราคา',
    openMenuLabel: 'เปิดเมนูนำทาง',
    groups: [
      {
        id: 'products',
        label: 'ผลิตภัณฑ์',
        items: [
          {
            title: 'ปั๊มอุตสาหกรรม',
            description: 'ปั๊มแบบแรงเหวี่ยง เฟือง และปั๊มเคมีสำหรับสายการผลิต',
            href: '#products',
            icon: 'pump',
          },
          {
            title: 'วาล์วและข้อต่อ',
            description: 'วาล์วสแตนเลส หน้าแปลน และข้อต่อท่อ',
            href: '#products',
            icon: 'valve',
          },
          {
            title: 'มอเตอร์และไดรฟ์',
            description: 'มอเตอร์ IE3/IE4 อินเวอร์เตอร์ และชุดควบคุมการเคลื่อนที่',
            href: '#products',
            icon: 'motor',
          },
          {
            title: 'OEM / ODM แบบกำหนดเอง',
            description: 'การผลิตฉลากเฉพาะ บรรจุภัณฑ์ และข้อมูลจำเพาะพิเศษ',
            href: '#products',
            icon: 'custom',
          },
        ],
        featured: {
          title: 'แคตตาล็อกผลิตภัณฑ์',
          description: 'สำรวจผลิตภัณฑ์ตัวอย่างที่ขับเคลื่อนด้วย Payload และแสดงผลด้วยการ์ด Astryx',
          linkLabel: 'ดูหน้าแคตตาล็อก',
          linkHref: '/astryx-lab',
        },
      },
      {
        id: 'factory',
        label: 'ศักยภาพโรงงาน',
        items: [
          {
            title: 'ฐานการผลิต',
            description: 'ตัวอย่างข้อมูลสายการผลิต กำลังการผลิต และพื้นที่โรงงาน',
            href: '#factory',
            icon: 'factory',
          },
          {
            title: 'คุณภาพและมาตรฐาน',
            description: 'ภาพรวมเอกสาร ISO 9001, CE และ RoHS',
            href: '#factory',
            icon: 'shield',
          },
          {
            title: 'การตรวจสอบและทดสอบ',
            description: 'ห้องปฏิบัติการในโรงงาน การทดสอบแรงดัน และการตรวจก่อนจัดส่ง',
            href: '#factory',
            icon: 'test',
          },
          {
            title: 'วิจัยพัฒนาและแม่พิมพ์',
            description: 'ทีมวิศวกร การทำตัวอย่างรวดเร็ว และการพัฒนาแม่พิมพ์',
            href: '#factory',
            icon: 'rnd',
          },
        ],
        featured: {
          title: 'พร้อมสำหรับการตรวจโรงงาน',
          description: 'พื้นที่รวมใบรับรอง รายงานการตรวจ และรายการเครื่องจักร',
          linkLabel: 'ดูรายละเอียดโรงงาน',
          linkHref: '#factory',
        },
      },
      {
        id: 'resources',
        label: 'แหล่งข้อมูล',
        items: [
          {
            title: 'การจัดส่งและ Incoterms',
            description: 'ตัวเลือก EXW, FOB, CIF และ DDP พร้อมการรวมสินค้า',
            href: '#resources',
            icon: 'shipping',
          },
          {
            title: 'กรณีศึกษา',
            description: 'ตัวแทนจำหน่ายและแบรนด์ OEM ทำงานร่วมกับโรงงานตัวอย่างอย่างไร',
            href: '#resources',
            icon: 'case',
          },
          {
            title: 'คำถามที่พบบ่อย',
            description: 'MOQ การสุ่มตัวอย่าง เงื่อนไขการชำระเงิน และการรับประกัน',
            href: '#resources',
            icon: 'faq',
          },
          {
            title: 'ขอใบเสนอราคา',
            description: 'ส่งแบบหรือข้อมูลจำเพาะเพื่อรับการตอบกลับ RFQ แบบมีโครงสร้าง',
            href: '/rfq',
            icon: 'quote',
          },
        ],
        featured: {
          title: 'ต้องการใบเสนอราคาเร็ว?',
          description: 'เปิดฟอร์ม RFQ สี่ภาษา พร้อมบริบทผลิตภัณฑ์และการบันทึกใน Payload',
          linkLabel: 'เริ่มขอใบเสนอราคา',
          linkHref: '/rfq',
        },
      },
    ],
  },
  ar: {
    navLabel: 'التنقل الرئيسي',
    brand: 'Meridian',
    brandTagline: 'عرض تصدير B2B',
    languageLabel: 'اللغة',
    requestQuote: 'اطلب عرض سعر',
    openMenuLabel: 'فتح قائمة التنقل',
    groups: [
      {
        id: 'products',
        label: 'المنتجات',
        items: [
          {
            title: 'المضخات الصناعية',
            description: 'مضخات طرد مركزي وترسية وجرعات لخطوط المعالجة.',
            href: '#products',
            icon: 'pump',
          },
          {
            title: 'الصمامات والتوصيلات',
            description: 'صمامات وفلنجات وتوصيلات أنابيب من الفولاذ المقاوم للصدأ.',
            href: '#products',
            icon: 'valve',
          },
          {
            title: 'المحركات ومشغلات الحركة',
            description: 'محركات IE3/IE4 ومغيرات تردد وأطقم تحكم بالحركة.',
            href: '#products',
            icon: 'motor',
          },
          {
            title: 'تصنيع OEM / ODM مخصص',
            description: 'إنتاج بعلامة خاصة وتغليف ومواصفات مخصصة.',
            href: '#products',
            icon: 'custom',
          },
        ],
        featured: {
          title: 'كتالوج المنتجات',
          description: 'استعرض المنتج التجريبي المخزّن في Payload والمعروض ببطاقات Astryx.',
          linkLabel: 'تصفح صفحة المختبر',
          linkHref: '/astryx-lab',
        },
      },
      {
        id: 'factory',
        label: 'قوة المصنع',
        items: [
          {
            title: 'قاعدة التصنيع',
            description: 'ملف تجريبي لخطوط الإنتاج والطاقة والمساحة الإجمالية.',
            href: '#factory',
            icon: 'factory',
          },
          {
            title: 'الجودة والامتثال',
            description: 'نظرة عامة على وثائق ISO 9001 و CE و RoHS.',
            href: '#factory',
            icon: 'shield',
          },
          {
            title: 'الفحص والاختبار',
            description: 'مختبر داخلي واختبارات ضغط وفحوصات قبل الشحن.',
            href: '#factory',
            icon: 'test',
          },
          {
            title: 'البحث والتطوير والقوالب',
            description: 'فريق هندسي ونماذج أولية سريعة وتطوير القوالب.',
            href: '#factory',
            icon: 'rnd',
          },
        ],
        featured: {
          title: 'جاهزون لتدقيق المصنع',
          description: 'مساحة مخصصة للشهادات وتقارير التدقيق وقوائم المعدات.',
          linkLabel: 'تفاصيل المصنع',
          linkHref: '#factory',
        },
      },
      {
        id: 'resources',
        label: 'الموارد',
        items: [
          {
            title: 'الشحن وشروط التجارة',
            description: 'خيارات EXW و FOB و CIF و DDP مع شحن مجمّع.',
            href: '#resources',
            icon: 'shipping',
          },
          {
            title: 'دراسات الحالة',
            description: 'كيف يتعاون الموزعون وعلامات OEM مع المصنع التجريبي.',
            href: '#resources',
            icon: 'case',
          },
          {
            title: 'الأسئلة الشائعة',
            description: 'الحد الأدنى للطلب والعينات وشروط الدفع والضمان.',
            href: '#resources',
            icon: 'faq',
          },
          {
            title: 'اطلب عرض سعر',
            description: 'أرسل الرسومات أو المواصفات واحصل على رد RFQ منظم.',
            href: '/rfq',
            icon: 'quote',
          },
        ],
        featured: {
          title: 'هل تحتاج عرض سعر سريعًا؟',
          description: 'افتح نموذج RFQ بأربع لغات مع سياق المنتج والتخزين في Payload.',
          linkLabel: 'ابدأ طلب عرض السعر',
          linkHref: '/rfq',
        },
      },
    ],
  },
}

const navLabCopy: Record<Locale, NavLabCopy> = {
  en: {
    eyebrow: 'Navigation experiment',
    heading: 'Mega menu + mobile drawer with Astryx',
    intro:
      'A B2B top navigation grouped into Products, Factory strength and Resources. On desktop the three groups open full-width mega menus; below 768px the same items move into a drill-down mobile navigation drawer.',
    desktopHint: 'Desktop: hover or click a top-level group. Each panel pairs a two-column link grid with a featured card.',
    mobileHint: 'Mobile: tap the menu button to open the drawer. Mega menus expand inline and link rows become reachable by touch.',
    openLab: 'Open Astryx × Payload lab',
    startRfq: 'Open the RFQ form',
    groupEyebrows: {
      products: 'Products',
      factory: 'Factory strength',
      resources: 'Resources',
    },
    footerNote: 'Fictional B2B export demo used for the Astryx navigation experiment.',
    footerRights: 'Meridian Trade · Demo',
  },
  zh: {
    eyebrow: '导航实验',
    heading: '用 Astryx 构建 Mega Menu 与移动端抽屉导航',
    intro:
      '按「产品分类 / 工厂实力 / 资源中心」分组的 B2B 顶部导航。桌面端三组打开全宽 Mega Menu；768px 以下同一组菜单收进可逐级展开的移动端抽屉。',
    desktopHint: '桌面端：悬停或点击一级菜单；每个面板由两列链接网格和一张推荐卡片组成。',
    mobileHint: '移动端：点击菜单按钮打开抽屉；Mega Menu 在抽屉内展开，链接行适合触控。',
    openLab: '打开 Astryx × Payload 实验页',
    startRfq: '打开 RFQ 询盘表单',
    groupEyebrows: {
      products: '产品分类',
      factory: '工厂实力',
      resources: '资源中心',
    },
    footerNote: '用于 Astryx 导航实验的虚构 B2B 外贸演示站。',
    footerRights: 'Meridian Trade · 演示',
  },
  th: {
    eyebrow: 'การทดลองการนำทาง',
    heading: 'เมนูแบบเมกะและลิ้นชักมือถือด้วย Astryx',
    intro:
      'การนำทางด้านบนสำหรับ B2B แบ่งเป็นผลิตภัณฑ์ ศักยภาพโรงงาน และแหล่งข้อมูล บนเดสก์ท็อปทั้งสามกลุ่มเปิดเมนูเต็มความกว้าง ส่วนต่ำกว่า 768px รายการเดียวกันจะย้ายเข้าเมนูลิ้นชักที่ขยายทีละระดับได้',
    desktopHint: 'เดสก์ท็อป: ชี้หรือคลิกกลุ่มหลัก แต่ละแผงมีตารางลิงก์สองคอลัมน์และการ์ดแนะนำ',
    mobileHint: 'มือถือ: แตะปุ่มเมนูเพื่อเปิดลิ้นชัก เมนูจะขยายในลิ้นชักและแตะลิงก์ได้ง่าย',
    openLab: 'เปิดหน้า Astryx × Payload Lab',
    startRfq: 'เปิดฟอร์ม RFQ',
    groupEyebrows: {
      products: 'ผลิตภัณฑ์',
      factory: 'ศักยภาพโรงงาน',
      resources: 'แหล่งข้อมูล',
    },
    footerNote: 'เดโมส่งออก B2B สมมติสำหรับการทดลองระบบนำทาง Astryx',
    footerRights: 'Meridian Trade · เดโม',
  },
  ar: {
    eyebrow: 'تجربة التنقل',
    heading: 'قائمة ميجا ولائحة جوال منسدلة باستخدام Astryx',
    intro:
      'تنقل علوي لموقع B2B مقسّم إلى المنتجات وقوة المصنع والموارد. على الحاسوب تفتح المجموعات الثلاث قوائم ميجا بعرض كامل، وأقل من 768 بكسل تنتقل العناصر نفسها إلى لائحة جوال منسدلة قابلة للتوسّع.',
    desktopHint: 'على الحاسوب: مرّر أو انقر فوق مجموعة رئيسية. تجمع كل لوحة شبكة روابط بعمودين وبطاقة مميزة.',
    mobileHint: 'على الجوال: انقر زر القائمة لفتح اللائحة. تتوسّع قوائم الميجا داخل اللائحة وتصبح الروابط مناسبة للمس.',
    openLab: 'افتح مختبر Astryx × Payload',
    startRfq: 'افتح نموذج RFQ',
    groupEyebrows: {
      products: 'المنتجات',
      factory: 'قوة المصنع',
      resources: 'الموارد',
    },
    footerNote: 'موقع تصدير B2B تجريبي خيالي لتجربة التنقل في Astryx.',
    footerRights: 'Meridian Trade · تجريبي',
  },
}

export function buildSiteNav(locale: Locale): SiteNavData {
  const data = navData[locale]
  const resolve = (href: string) => (href.startsWith('#') ? href : `/${locale}${href}`)
  return {
    ...data,
    groups: data.groups.map((group) => ({
      ...group,
      items: group.items.map((item) => ({ ...item, href: resolve(item.href) })),
      featured: { ...group.featured, linkHref: resolve(group.featured.linkHref) },
    })),
  }
}

export function getNavLabCopy(locale: Locale): NavLabCopy {
  return navLabCopy[locale]
}
