import type { Locale } from '@/utilities/locales'

export type FooterLink = {
  label: string
  href: string
}

export type FooterGroup = {
  id: 'products' | 'factory' | 'resources'
  title: string
  links: FooterLink[]
}

export type FooterExternalChannel = {
  id: 'linkedin' | 'youtube' | 'facebook' | 'instagram' | 'alibaba'
  label: string
  description: string
  icon: string
  href: string
}

export type FooterData = {
  cta: {
    eyebrow: string
    heading: string
    body: string
    primary: string
    secondary: string
    replyNote: string
  }
  brand: {
    tagline: string
    description: string
    standardsLabel: string
  }
  contact: {
    title: string
    emailLabel: string
    email: string
    phoneLabel: string
    phone: string
    addressLabel: string
    address: string
    hoursLabel: string
    hours: string
  }
  groupsLabel: string
  groups: FooterGroup[]
  external: {
    title: string
    note: string
    opensInNewTab: string
    channels: FooterExternalChannel[]
  }
  legal: {
    note: string
    privacy: string
    terms: string
    cookies: string
    sitemap: string
    label: string
  }
}

const contact = {
  email: 'sales@meridian-demo.example',
  phone: '+86 574 0000 0000',
}

const externalChannels: FooterExternalChannel[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    description: '',
    icon: '/social/linkedin.svg',
    href: 'https://www.linkedin.com/',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    description: '',
    icon: '/social/youtube.svg',
    href: 'https://www.youtube.com/',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    description: '',
    icon: '/social/facebook.svg',
    href: 'https://www.facebook.com/',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    description: '',
    icon: '/social/instagram.svg',
    href: 'https://www.instagram.com/',
  },
  {
    id: 'alibaba',
    label: 'Alibaba',
    description: '',
    icon: '/social/alibaba.svg',
    href: 'https://www.alibaba.com/',
  },
]

const externalDescriptions: Record<Locale, Record<FooterExternalChannel['id'], string>> = {
  en: {
    linkedin: 'Company news & trade updates',
    youtube: 'Factory tours & product demos',
    facebook: 'Trade shows & exhibitions',
    instagram: 'Product highlights & behind the scenes',
    alibaba: 'Online storefront (demo)',
  },
  zh: {
    linkedin: '公司动态与行业资讯',
    youtube: '工厂参观与产品演示',
    facebook: '展会与活动',
    instagram: '产品亮点与幕后',
    alibaba: '线上店铺（演示）',
  },
  th: {
    linkedin: 'ข่าวบริษัทและอัปเดตการค้า',
    youtube: 'ทัวร์โรงงานและสาธิตผลิตภัณฑ์',
    facebook: 'งานแสดงสินค้าและนิทรรศการ',
    instagram: 'ไฮไลต์ผลิตภัณฑ์และเบื้องหลัง',
    alibaba: 'หน้าร้านออนไลน์ (สาธิต)',
  },
  ar: {
    linkedin: 'أخبار الشركة وتحديثات التجارة',
    youtube: 'جولات المصنع وعروض المنتجات',
    facebook: 'المعارض والفعاليات التجارية',
    instagram: 'أبرز المنتجات وكواليس العمل',
    alibaba: 'المتجر الإلكتروني (تجريبي)',
  },
}

const footerData: Record<Locale, Omit<FooterData, 'external'> & { external: Omit<FooterData['external'], 'channels'> }> = {
  en: {
    cta: {
      eyebrow: 'Ready to source?',
      heading: 'Get a quotation for your next order',
      body: 'Send specifications, drawings or target quantities. Our export team will reply with a structured RFQ response.',
      primary: 'Request a quote',
      secondary: 'Browse product catalog',
      replyNote: 'Typical reply time: 1 business day',
    },
    brand: {
      tagline: 'B2B Export Demo',
      description:
        'Fictional industrial supplier used to test the Astryx footer: structured navigation, contact details, external channels and compliance links in one place.',
      standardsLabel: 'Standards & compliance',
    },
    contact: {
      title: 'Contact export sales',
      emailLabel: 'Email',
      email: contact.email,
      phoneLabel: 'Phone / WhatsApp',
      phone: contact.phone,
      addressLabel: 'Factory',
      address: 'No. 88 Export Park Road, Ningbo, Zhejiang, China',
      hoursLabel: 'Office hours',
      hours: 'Mon–Fri · 09:00–18:00 (GMT+8)',
    },
    groupsLabel: 'Footer navigation',
    groups: [
      {
        id: 'products',
        title: 'Products',
        links: [
          { label: 'Industrial Pumps', href: '/nav-lab#products' },
          { label: 'Valves & Fittings', href: '/nav-lab#products' },
          { label: 'Motors & Drives', href: '/nav-lab#products' },
          { label: 'Custom OEM / ODM', href: '/nav-lab#products' },
          { label: 'Product catalog', href: '/astryx-lab' },
        ],
      },
      {
        id: 'factory',
        title: 'Factory strength',
        links: [
          { label: 'Manufacturing Base', href: '/nav-lab#factory' },
          { label: 'Quality & Compliance', href: '/nav-lab#factory' },
          { label: 'Inspection & Testing', href: '/nav-lab#factory' },
          { label: 'R&D and Tooling', href: '/nav-lab#factory' },
          { label: 'Factory overview', href: '/nav-lab#factory' },
        ],
      },
      {
        id: 'resources',
        title: 'Resources & support',
        links: [
          { label: 'Shipping & Incoterms', href: '/nav-lab#resources' },
          { label: 'Case Studies', href: '/nav-lab#resources' },
          { label: 'FAQ', href: '/nav-lab#resources' },
          { label: 'Request a Quote', href: '/rfq' },
          { label: 'Astryx × Payload lab', href: '/astryx-lab' },
        ],
      },
    ],
    external: {
      title: 'External channels',
      note: 'Official social profiles and storefronts (demo placeholders). Links open in a new tab.',
      opensInNewTab: 'opens in a new tab',
    },
    legal: {
      note: 'This is a fictional B2B export demo built for the Astryx footer experiment.',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
      cookies: 'Cookie Settings',
      sitemap: 'Sitemap',
      label: 'Legal links',
    },
  },
  zh: {
    cta: {
      eyebrow: '准备好采购了吗？',
      heading: '获取下一批订单的报价',
      body: '发送规格、图纸或目标数量，我们的外贸团队会给出结构化的 RFQ 回复。',
      primary: '提交询盘',
      secondary: '浏览产品目录',
      replyNote: '通常 1 个工作日内回复',
    },
    brand: {
      tagline: '外贸 B2B 演示站',
      description:
        '用于测试 Astryx 页脚的虚构工业供应商：在一个区域集中呈现结构化导航、联系方式、外部渠道与合规链接。',
      standardsLabel: '标准与合规',
    },
    contact: {
      title: '联系外贸销售',
      emailLabel: '邮箱',
      email: contact.email,
      phoneLabel: '电话 / WhatsApp',
      phone: contact.phone,
      addressLabel: '工厂地址',
      address: '中国浙江省宁波市出口园区 88 号',
      hoursLabel: '工作时间',
      hours: '周一至周五 · 09:00–18:00（GMT+8）',
    },
    groupsLabel: '页脚导航',
    groups: [
      {
        id: 'products',
        title: '产品分类',
        links: [
          { label: '工业泵', href: '/nav-lab#products' },
          { label: '阀门与管件', href: '/nav-lab#products' },
          { label: '电机与驱动器', href: '/nav-lab#products' },
          { label: 'OEM / ODM 定制', href: '/nav-lab#products' },
          { label: '产品目录', href: '/astryx-lab' },
        ],
      },
      {
        id: 'factory',
        title: '工厂实力',
        links: [
          { label: '生产基地', href: '/nav-lab#factory' },
          { label: '质量与合规', href: '/nav-lab#factory' },
          { label: '检验与测试', href: '/nav-lab#factory' },
          { label: '研发与模具', href: '/nav-lab#factory' },
          { label: '工厂概览', href: '/nav-lab#factory' },
        ],
      },
      {
        id: 'resources',
        title: '资源与支持',
        links: [
          { label: '物流与贸易条款', href: '/nav-lab#resources' },
          { label: '客户案例', href: '/nav-lab#resources' },
          { label: '常见问题', href: '/nav-lab#resources' },
          { label: '提交询盘', href: '/rfq' },
          { label: 'Astryx × Payload 实验页', href: '/astryx-lab' },
        ],
      },
    ],
    external: {
      title: '外部渠道',
      note: '官方社媒与店铺入口（演示占位）。链接会在新标签页打开。',
      opensInNewTab: '在新标签页打开',
    },
    legal: {
      note: '这是用于 Astryx 页脚实验的虚构 B2B 外贸演示站。',
      privacy: '隐私政策',
      terms: '使用条款',
      cookies: 'Cookie 设置',
      sitemap: '网站地图',
      label: '法律与政策',
    },
  },
  th: {
    cta: {
      eyebrow: 'พร้อมเริ่มจัดซื้อหรือยัง?',
      heading: 'ขอใบเสนอราคาสำหรับคำสั่งซื้อถัดไป',
      body: 'ส่งข้อมูลจำเพาะ แบบวิศวกรรม หรือจำนวนที่ต้องการ ทีมส่งออกของเราจะตอบกลับในรูปแบบ RFQ ที่มีโครงสร้าง',
      primary: 'ขอใบเสนอราคา',
      secondary: 'ดูแคตตาล็อกผลิตภัณฑ์',
      replyNote: 'เวลาตอบกลับโดยทั่วไป: 1 วันทำการ',
    },
    brand: {
      tagline: 'เดโมส่งออก B2B',
      description:
        'ซัพพลายเออร์อุตสาหกรรมสมมติสำหรับทดสอบส่วนท้าย Astryx: การนำทางที่มีโครงสร้าง ข้อมูลติดต่อ ช่องทางภายนอก และลิงก์มาตรฐานในที่เดียว',
      standardsLabel: 'มาตรฐานและการปฏิบัติตาม',
    },
    contact: {
      title: 'ติดต่อฝ่ายขายต่างประเทศ',
      emailLabel: 'อีเมล',
      email: contact.email,
      phoneLabel: 'โทรศัพท์ / WhatsApp',
      phone: contact.phone,
      addressLabel: 'โรงงาน',
      address: '88 Export Park Road หนิงโป เจ้อเจียง จีน',
      hoursLabel: 'เวลาทำการ',
      hours: 'จันทร์–ศุกร์ · 09:00–18:00 (GMT+8)',
    },
    groupsLabel: 'การนำทางส่วนท้าย',
    groups: [
      {
        id: 'products',
        title: 'ผลิตภัณฑ์',
        links: [
          { label: 'ปั๊มอุตสาหกรรม', href: '/nav-lab#products' },
          { label: 'วาล์วและข้อต่อ', href: '/nav-lab#products' },
          { label: 'มอเตอร์และไดรฟ์', href: '/nav-lab#products' },
          { label: 'OEM / ODM แบบกำหนดเอง', href: '/nav-lab#products' },
          { label: 'แคตตาล็อกผลิตภัณฑ์', href: '/astryx-lab' },
        ],
      },
      {
        id: 'factory',
        title: 'ศักยภาพโรงงาน',
        links: [
          { label: 'ฐานการผลิต', href: '/nav-lab#factory' },
          { label: 'คุณภาพและมาตรฐาน', href: '/nav-lab#factory' },
          { label: 'การตรวจสอบและทดสอบ', href: '/nav-lab#factory' },
          { label: 'วิจัยพัฒนาและแม่พิมพ์', href: '/nav-lab#factory' },
          { label: 'ภาพรวมโรงงาน', href: '/nav-lab#factory' },
        ],
      },
      {
        id: 'resources',
        title: 'แหล่งข้อมูลและฝ่ายสนับสนุน',
        links: [
          { label: 'การจัดส่งและ Incoterms', href: '/nav-lab#resources' },
          { label: 'กรณีศึกษา', href: '/nav-lab#resources' },
          { label: 'คำถามที่พบบ่อย', href: '/nav-lab#resources' },
          { label: 'ขอใบเสนอราคา', href: '/rfq' },
          { label: 'ห้องทดลอง Astryx × Payload', href: '/astryx-lab' },
        ],
      },
    ],
    external: {
      title: 'ช่องทางภายนอก',
      note: 'โซเชียลและหน้าร้านทางการ (ตัวอย่างสาธิต) ลิงก์จะเปิดในแท็บใหม่',
      opensInNewTab: 'เปิดในแท็บใหม่',
    },
    legal: {
      note: 'นี่คือเดโมส่งออก B2B สมมติที่สร้างขึ้นสำหรับการทดลองส่วนท้าย Astryx',
      privacy: 'นโยบายความเป็นส่วนตัว',
      terms: 'ข้อกำหนดการใช้งาน',
      cookies: 'การตั้งค่าคุกกี้',
      sitemap: 'แผนผังเว็บไซต์',
      label: 'ลิงก์กฎหมาย',
    },
  },
  ar: {
    cta: {
      eyebrow: 'هل أنت جاهز للشراء؟',
      heading: 'احصل على عرض سعر لطلبك القادم',
      body: 'أرسل المواصفات أو الرسومات أو الكميات المستهدفة، وسيرد فريق التصدير لدينا باستجابة RFQ منظمة.',
      primary: 'اطلب عرض سعر',
      secondary: 'تصفح كتالوج المنتجات',
      replyNote: 'وقت الرد المعتاد: يوم عمل واحد',
    },
    brand: {
      tagline: 'عرض تصدير B2B',
      description:
        'مورّد صناعي خيالي لاختبار تذييل Astryx: تنقل منظم وبيانات تواصل وقنوات خارجية وروابط امتثال في مكان واحد.',
      standardsLabel: 'المعايير والامتثال',
    },
    contact: {
      title: 'تواصل مع مبيعات التصدير',
      emailLabel: 'البريد الإلكتروني',
      email: contact.email,
      phoneLabel: 'الهاتف / واتساب',
      phone: contact.phone,
      addressLabel: 'المصنع',
      address: '88 طريق إكسبورت بارك، نينغبو، تشجيانغ، الصين',
      hoursLabel: 'ساعات العمل',
      hours: 'الاثنين–الجمعة · 09:00–18:00 (GMT+8)',
    },
    groupsLabel: 'تنقل التذييل',
    groups: [
      {
        id: 'products',
        title: 'المنتجات',
        links: [
          { label: 'المضخات الصناعية', href: '/nav-lab#products' },
          { label: 'الصمامات والتوصيلات', href: '/nav-lab#products' },
          { label: 'المحركات ومشغلات الحركة', href: '/nav-lab#products' },
          { label: 'تصنيع OEM / ODM مخصص', href: '/nav-lab#products' },
          { label: 'كتالوج المنتجات', href: '/astryx-lab' },
        ],
      },
      {
        id: 'factory',
        title: 'قوة المصنع',
        links: [
          { label: 'قاعدة التصنيع', href: '/nav-lab#factory' },
          { label: 'الجودة والامتثال', href: '/nav-lab#factory' },
          { label: 'الفحص والاختبار', href: '/nav-lab#factory' },
          { label: 'البحث والتطوير والقوالب', href: '/nav-lab#factory' },
          { label: 'نظرة عامة على المصنع', href: '/nav-lab#factory' },
        ],
      },
      {
        id: 'resources',
        title: 'الموارد والدعم',
        links: [
          { label: 'الشحن وشروط التجارة', href: '/nav-lab#resources' },
          { label: 'دراسات الحالة', href: '/nav-lab#resources' },
          { label: 'الأسئلة الشائعة', href: '/nav-lab#resources' },
          { label: 'اطلب عرض سعر', href: '/rfq' },
          { label: 'مختبر Astryx × Payload', href: '/astryx-lab' },
        ],
      },
    ],
    external: {
      title: 'القنوات الخارجية',
      note: 'حسابات التواصل والمتاجر الرسمية (عناصر تجريبية). تُفتح الروابط في علامة تبويب جديدة.',
      opensInNewTab: 'يفتح في علامة تبويب جديدة',
    },
    legal: {
      note: 'هذا موقع تصدير B2B خيالي تجريبي أُنشئ لتجربة تذييل Astryx.',
      privacy: 'سياسة الخصوصية',
      terms: 'شروط الاستخدام',
      cookies: 'إعدادات ملفات تعريف الارتباط',
      sitemap: 'خريطة الموقع',
      label: 'روابط قانونية',
    },
  },
}

export function buildFooterData(locale: Locale): FooterData {
  const data = footerData[locale]
  const resolve = (href: string) => (href.startsWith('#') ? href : `/${locale}${href}`)
  return {
    ...data,
    groups: data.groups.map((group) => ({
      ...group,
      links: group.links.map((link) => ({ ...link, href: resolve(link.href) })),
    })),
    external: {
      ...data.external,
      channels: externalChannels.map((channel) => ({
        ...channel,
        description: externalDescriptions[locale][channel.id],
      })),
    },
  }
}
