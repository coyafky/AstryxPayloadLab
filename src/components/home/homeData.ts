import type { Locale } from '@/utilities/locales'

export type HomeIconName = 'custom' | 'test' | 'shipping' | 'shield' | 'quote'

export type HomeAdvantage = {
  icon: HomeIconName
  title: string
  body: string
}

export type HomeStep = {
  title: string
  body: string
}

export type HomeFaqItem = {
  q: string
  a: string
}

export type HomeData = {
  hero: {
    eyebrow: string
    title: string
    subtitle: string
    primaryCta: string
    secondaryCta: string
    badges: string[]
    trustNote: string
    imageAlt: string
    featuredLabel: string
    featuredCta: string
    moqShort: (n: number) => string
    fromLabel: string
  }
  stats: Array<{ value: string; label: string }>
  categories: {
    eyebrow: string
    title: string
    intro: string
    allLink: string
    specCount: (n: number) => string
    empty: string
  }
  featured: {
    eyebrow: string
    title: string
    intro: string
    viewAll: string
    details: string
    moq: (n: number) => string
    priceOnRequest: string
  }
  advantages: {
    eyebrow: string
    title: string
    intro: string
    items: HomeAdvantage[]
  }
  process: {
    eyebrow: string
    title: string
    intro: string
    stepLabel: (n: number) => string
    steps: HomeStep[]
  }
  applications: {
    eyebrow: string
    title: string
    intro: string
    items: string[]
  }
  certifications: {
    eyebrow: string
    title: string
    intro: string
    items: Array<{ name: string; note: string }>
  }
  faq: {
    eyebrow: string
    title: string
    intro: string
    items: HomeFaqItem[]
  }
  cta: {
    title: string
    body: string
    primary: string
    secondary: string
    note: string
  }
}

export const homeData: Record<Locale, HomeData> = {
  en: {
    hero: {
      eyebrow: 'Factory-direct B2B supplier · OEM / ODM',
      title: 'Custom wheels and industrial components, built to your specification',
      subtitle:
        'Meridian manufactures forged and flow-formed alloy wheels and industrial components for distributors, tuning shops and private-label brands. MOQ from 4 pieces, with full inspection before shipment.',
      primaryCta: 'Request a quote',
      secondaryCta: 'Browse products',
      badges: ['ISO 9001', 'CE', 'RoHS', 'SGS audited'],
      trustNote: 'Typically replies within 4 business hours',
      imageAlt: 'Factory-direct wheel and component manufacturing',
      featuredLabel: 'Featured product',
      featuredCta: 'View details',
      moqShort: (n) => `MOQ ${n} pcs`,
      fromLabel: 'From',
    },
    stats: [
      { value: '16+', label: 'Years manufacturing' },
      { value: '12,000 m²', label: 'Factory floor' },
      { value: '60+', label: 'Export countries' },
      { value: '4 pcs', label: 'Starting MOQ' },
    ],
    categories: {
      eyebrow: 'Product categories',
      title: 'Find the right product line',
      intro:
        'Each category carries its own specification template, so the parameters you see are exactly what buyers compare.',
      allLink: 'View all products',
      specCount: (n) => `${n} specification parameters`,
      empty: 'Product categories will appear here once they are published in Payload.',
    },
    featured: {
      eyebrow: 'Featured products',
      title: 'Ready-to-quote products',
      intro: 'Prices, MOQ and lead time come straight from the Payload catalog.',
      viewAll: 'View all products',
      details: 'View details',
      moq: (n) => `MOQ ${n} pcs`,
      priceOnRequest: 'Price on request',
    },
    advantages: {
      eyebrow: 'Why buyers choose us',
      title: 'Manufacturing depth, export discipline',
      intro:
        'A single accountable team from drawing to container loading — so your procurement cycle stays predictable.',
      items: [
        {
          icon: 'custom',
          title: 'OEM / ODM engineering',
          body: 'From drawing to tooling: diameter, PCD, offset, finish and packaging customized to your market.',
        },
        {
          icon: 'test',
          title: 'Inspection before shipment',
          body: 'Material certificates, dimensional checks and load testing with reports on every order.',
        },
        {
          icon: 'shipping',
          title: 'Stable lead time',
          body: 'In-house forging, machining and finishing lines keep production predictable — 10–20 days typical.',
        },
        {
          icon: 'shield',
          title: 'Export-ready trade terms',
          body: 'EXW / FOB / CIF quotations, export packaging and complete shipping documents.',
        },
      ],
    },
    process: {
      eyebrow: 'How we work',
      title: 'From inquiry to shipment in four steps',
      intro: 'Clear milestones and one contact person throughout your order.',
      stepLabel: (n) => `Step ${n}`,
      steps: [
        {
          title: 'Share requirements',
          body: 'Send the model, dimensions, quantity and target price — or upload your drawing.',
        },
        {
          title: 'Get quotation & sample',
          body: 'Costed proposal within 1 business day, with an optional pre-production sample.',
        },
        {
          title: 'Approve production',
          body: 'Tooling and first-article approval, then batch production with inspection reports.',
        },
        {
          title: 'Shipment & documents',
          body: 'Export packing, booking and documents; loading photos shared before dispatch.',
        },
      ],
    },
    applications: {
      eyebrow: 'Applications & industries',
      title: 'Built for demanding duty cycles',
      intro: 'Products and configurations tuned for the markets and machinery you serve.',
      items: [
        'Automotive & EV',
        'Industrial equipment',
        'Water treatment',
        'Food & beverage',
        'Energy & utilities',
        'OEM private label',
      ],
    },
    certifications: {
      eyebrow: 'Certifications & compliance',
      title: 'Documented quality you can verify',
      intro: 'Certificates and third-party inspection reports are available with every quotation.',
      items: [
        { name: 'ISO 9001', note: 'Quality management system' },
        { name: 'ISO 14001', note: 'Environmental management' },
        { name: 'CE', note: 'EU conformity' },
        { name: 'RoHS', note: 'Restricted substances' },
        { name: 'SGS / TÜV', note: 'Third-party inspection' },
        { name: 'DOT / JWL', note: 'Wheel load & impact testing' },
      ],
    },
    faq: {
      eyebrow: 'Buyer FAQ',
      title: 'Answers before you ask',
      intro: 'The questions buyers raise most often before sending an RFQ.',
      items: [
        {
          q: 'What is your minimum order quantity?',
          a: 'Wheel categories start at 4 pieces per style; other product lines range from 1 to 10 units. Custom tooling may require a higher MOQ.',
        },
        {
          q: 'Can you produce to my drawing or brand?',
          a: 'Yes. Send 2D/3D drawings or a sample — we handle tooling, material selection, finish, logo engraving and branded packaging.',
        },
        {
          q: 'How long does delivery take?',
          a: 'Typical lead time is 10–20 days after deposit, plus 25–35 days sea freight. Air and express options are available for samples.',
        },
        {
          q: 'Which payment and trade terms do you accept?',
          a: 'We quote EXW, FOB and CIF. Standard terms are 30% T/T deposit with the balance against B/L copy; L/C at sight for larger orders.',
        },
        {
          q: 'Do you provide samples and inspection reports?',
          a: 'Yes. Pre-production samples are available, and every shipment includes material certificates, dimensional reports and load test data on request.',
        },
      ],
    },
    cta: {
      title: 'Send your RFQ and get a costed proposal in 1 business day',
      body: 'Tell us the model, quantity, destination port and any custom requirements.',
      primary: 'Submit an inquiry',
      secondary: 'Browse product catalog',
      note: 'No obligation · NDA available for custom drawings',
    },
  },
  zh: {
    hero: {
      eyebrow: '工厂直供外贸 B2B · OEM / ODM',
      title: '按你的规格，定制轮毂与工业部件',
      subtitle:
        'Meridian 为经销商、改装店与自有品牌客户生产锻造及旋压铝合金轮毂和工业部件。4 件起订，出货前全检。',
      primaryCta: '获取报价',
      secondaryCta: '浏览产品',
      badges: ['ISO 9001', 'CE', 'RoHS', 'SGS 验厂'],
      trustNote: '通常 4 个工作小时内回复',
      imageAlt: '工厂直供轮毂与部件制造',
      featuredLabel: '精选产品',
      featuredCta: '查看详情',
      moqShort: (n) => `起订 ${n} 件`,
      fromLabel: '起价',
    },
    stats: [
      { value: '16+', label: '年生产制造经验' },
      { value: '12,000 m²', label: '自有厂房面积' },
      { value: '60+', label: '出口国家与地区' },
      { value: '4 件', label: '最小起订量' },
    ],
    categories: {
      eyebrow: '产品品类',
      title: '找到合适的产品线',
      intro: '每个品类都有自己的参数模板，买家在列表与详情页看到的正是同构规格。',
      allLink: '查看全部产品',
      specCount: (n) => `${n} 项规格参数`,
      empty: '品类发布后会显示在这里。',
    },
    featured: {
      eyebrow: '精选产品',
      title: '可直接询价的产品',
      intro: '价格、起订量与交期直接来自 Payload 产品目录。',
      viewAll: '查看全部产品',
      details: '查看详情',
      moq: (n) => `起订 ${n} 件`,
      priceOnRequest: '价格面议',
    },
    advantages: {
      eyebrow: '为什么选择我们',
      title: '制造深度与出口规范',
      intro: '从图纸到装柜由同一个团队负责，让你的采购周期稳定可控。',
      items: [
        {
          icon: 'custom',
          title: 'OEM / ODM 定制工程',
          body: '从图纸到模具：直径、孔距、偏距、表面处理与包装都可按你的市场定制。',
        },
        {
          icon: 'test',
          title: '出货前检验',
          body: '每批订单附带材质证明、尺寸检测与载荷测试报告。',
        },
        {
          icon: 'shipping',
          title: '稳定交期',
          body: '自有锻造、机加与涂装产线，常规交期 10–20 天。',
        },
        {
          icon: 'shield',
          title: '出口贸易条款',
          body: '支持 EXW / FOB / CIF 报价、出口包装与全套运输单证。',
        },
      ],
    },
    process: {
      eyebrow: '合作流程',
      title: '从询盘到出货的四步',
      intro: '全程一个对接人，每个节点清晰可追踪。',
      stepLabel: (n) => `第 ${n} 步`,
      steps: [
        {
          title: '提交需求',
          body: '发送型号、尺寸、数量与目标价，或上传图纸。',
        },
        {
          title: '报价与打样',
          body: '1 个工作日内给出正式报价，可选产前样品。',
        },
        {
          title: '确认生产',
          body: '模具与首件确认后批量生产，随附检验报告。',
        },
        {
          title: '出货与单证',
          body: '出口包装、订舱与单证；装柜前提供装车照片。',
        },
      ],
    },
    applications: {
      eyebrow: '应用行业',
      title: '为高强度工况而生',
      intro: '按你所在的市场与设备工况提供匹配的配置。',
      items: [
        '汽车与新能源',
        '工业装备',
        '水处理',
        '食品饮料',
        '能源与公用事业',
        'OEM 贴牌',
      ],
    },
    certifications: {
      eyebrow: '认证与合规',
      title: '可核验的质量文件',
      intro: '每份报价都可附认证证书与第三方检测报告。',
      items: [
        { name: 'ISO 9001', note: '质量管理体系' },
        { name: 'ISO 14001', note: '环境管理体系' },
        { name: 'CE', note: '欧盟符合性' },
        { name: 'RoHS', note: '有害物质限制' },
        { name: 'SGS / TÜV', note: '第三方检验' },
        { name: 'DOT / JWL', note: '轮毂载荷与冲击测试' },
      ],
    },
    faq: {
      eyebrow: '买家常见问题',
      title: '询盘前先了解',
      intro: '买家在发送 RFQ 之前最常问的问题。',
      items: [
        {
          q: '最小起订量是多少？',
          a: '轮毂品类每款 4 件起订，其他产品线为 1–10 件。定制模具可能需要更高的起订量。',
        },
        {
          q: '可以按图纸或品牌定制吗？',
          a: '可以。发送 2D/3D 图纸或样品，我们负责模具、选材、表面处理、Logo 雕刻与品牌包装。',
        },
        {
          q: '交期多久？',
          a: '常规生产交期在收到定金后 10–20 天，海运另需 25–35 天。样品可走空运或快递。',
        },
        {
          q: '支持哪些付款与贸易条款？',
          a: '可报 EXW、FOB、CIF。常规为 30% T/T 定金、余款见提单副本；大额订单可做即期信用证。',
        },
        {
          q: '能提供样品和检测报告吗？',
          a: '可以。支持产前样品；每批货可提供材质证明、尺寸检测报告与载荷测试数据。',
        },
      ],
    },
    cta: {
      title: '发送询盘，1 个工作日内获得正式报价',
      body: '告诉我们型号、数量、目的港以及任何定制需求。',
      primary: '提交询盘',
      secondary: '浏览产品目录',
      note: '无任何义务 · 定制图纸可签保密协议',
    },
  },
  th: {
    hero: {
      eyebrow: 'ผู้ผลิตตรงสำหรับธุรกิจ B2B · OEM / ODM',
      title: 'ล้อแม็กและชิ้นส่วนอุตสาหกรรม ผลิตตามสเปกของคุณ',
      subtitle:
        'Meridian ผลิตล้ออะลูมิเนียมแบบตีขึ้นรูปและปั่นขึ้นรูป รวมถึงชิ้นส่วนอุตสาหกรรมสำหรับผู้จัดจำหน่าย ร้านแต่งรถ และแบรนด์ของตัวเอง สั่งขั้นต่ำ 4 ชิ้น พร้อมตรวจสอบทุกชุดก่อนจัดส่ง',
      primaryCta: 'ขอใบเสนอราคา',
      secondaryCta: 'ดูสินค้า',
      badges: ['ISO 9001', 'CE', 'RoHS', 'ตรวจประเมิน SGS'],
      trustNote: 'ตอบกลับภายใน 4 ชั่วโมงทำการ',
      imageAlt: 'โรงงานผลิตล้อและชิ้นส่วนโดยตรง',
      featuredLabel: 'สินค้าแนะนำ',
      featuredCta: 'ดูรายละเอียด',
      moqShort: (n) => `ขั้นต่ำ ${n} ชิ้น`,
      fromLabel: 'เริ่มที่',
    },
    stats: [
      { value: '16+', label: 'ปีที่ผลิต' },
      { value: '12,000 m²', label: 'พื้นที่โรงงาน' },
      { value: '60+', label: 'ประเทศที่ส่งออก' },
      { value: '4 ชิ้น', label: 'ยอดสั่งขั้นต่ำ' },
    ],
    categories: {
      eyebrow: 'หมวดหมู่สินค้า',
      title: 'เลือกกลุ่มสินค้าที่ต้องการ',
      intro: 'แต่ละหมวดหมู่มีเทมเพลตสเปกของตัวเอง สเปกที่แสดงจึงตรงกับที่ผู้ซื้อใช้เปรียบเทียบ',
      allLink: 'ดูสินค้าทั้งหมด',
      specCount: (n) => `${n} พารามิเตอร์`,
      empty: 'หมวดหมู่สินค้าจะแสดงที่นี่เมื่อเผยแพร่ใน Payload',
    },
    featured: {
      eyebrow: 'สินค้าแนะนำ',
      title: 'สินค้าพร้อมขอใบเสนอราคา',
      intro: 'ราคา ขั้นต่ำ และระยะเวลาส่งมอบดึงจากแคตตาล็อก Payload โดยตรง',
      viewAll: 'ดูสินค้าทั้งหมด',
      details: 'ดูรายละเอียด',
      moq: (n) => `ขั้นต่ำ ${n} ชิ้น`,
      priceOnRequest: 'สอบถามราคา',
    },
    advantages: {
      eyebrow: 'ทำไมผู้ซื้อเลือกเรา',
      title: 'ความแข็งแรงของโรงงาน มาตรฐานการส่งออก',
      intro: 'ทีมเดียวรับผิดชอบตั้งแต่แบบจนถึงการโหลดตู้คอนเทนเนอร์ ขั้นตอนจัดซื้อจึงคาดการณ์ได้',
      items: [
        {
          icon: 'custom',
          title: 'วิศวกรรม OEM / ODM',
          body: 'ตั้งแต่แบบถึงแม่พิมพ์ ปรับขนาด PCD ออฟเซต สีเคลือบ และบรรจุภัณฑ์ให้เข้ากับตลาดของคุณ',
        },
        {
          icon: 'test',
          title: 'ตรวจสอบก่อนส่งมอบ',
          body: 'ใบรับรองวัสดุ ตรวจขนาด และทดสอบน้ำหนัก พร้อมรายงานทุกคำสั่งซื้อ',
        },
        {
          icon: 'shipping',
          title: 'ระยะเวลาส่งมอบแน่นอน',
          body: 'มีสายการตีขึ้นรูป ปั่นขึ้นรูป และเคลือบผิวในโรงงาน ระยะเวลาปกติ 10–20 วัน',
        },
        {
          icon: 'shield',
          title: 'เงื่อนไขการค้าส่งออก',
          body: 'เสนอราคา EXW / FOB / CIF พร้อมบรรจุภัณฑ์ส่งออกและเอกสารขนส่งครบชุด',
        },
      ],
    },
    process: {
      eyebrow: 'ขั้นตอนการทำงาน',
      title: 'จากคำขอถึงจัดส่งใน 4 ขั้นตอน',
      intro: 'มีผู้ประสานงานคนเดียวตลอดทุกช่วงของคำสั่งซื้อ',
      stepLabel: (n) => `ขั้นตอนที่ ${n}`,
      steps: [
        { title: 'แจ้งความต้องการ', body: 'ส่งรุ่น ขนาด จำนวน และราคาเป้าหมาย หรืออัปโหลดแบบ' },
        { title: 'รับใบเสนอราคาและตัวอย่าง', body: 'เสนอราคาภายใน 1 วันทำการ เลือกตัวอย่างก่อนผลิตได้' },
        { title: 'อนุมัติการผลิต', body: 'ยืนยันแม่พิมพ์และชิ้นงานแรก แล้วผลิตจำนวนมากพร้อมรายงานตรวจสอบ' },
        { title: 'จัดส่งและเอกสาร', body: 'บรรจุภัณฑ์ส่งออก จองระวาง เอกสารครบ และส่งภาพการโหลดก่อนออกของ' },
      ],
    },
    applications: {
      eyebrow: 'การใช้งานและอุตสาหกรรม',
      title: 'สร้างมาเพื่อการใช้งานหนัก',
      intro: 'สินค้าและการตั้งค่าที่เหมาะกับตลาดและเครื่องจักรของคุณ',
      items: [
        'ยานยนต์และ EV',
        'เครื่องจักรอุตสาหกรรม',
        'ระบบบำบัดน้ำ',
        'อาหารและเครื่องดื่ม',
        'พลังงานและสาธารณูปโภค',
        'OEM แบรนด์ของตัวเอง',
      ],
    },
    certifications: {
      eyebrow: 'ใบรับรองและมาตรฐาน',
      title: 'คุณภาพที่มีเอกสารตรวจสอบได้',
      intro: 'แนบใบรับรองและรายงานตรวจสอบจากบุคคลที่สามกับทุกใบเสนอราคา',
      items: [
        { name: 'ISO 9001', note: 'ระบบบริหารคุณภาพ' },
        { name: 'ISO 14001', note: 'ระบบบริหารสิ่งแวดล้อม' },
        { name: 'CE', note: 'ความสอดคล้องสหภาพยุโรป' },
        { name: 'RoHS', note: 'จำกัดสารอันตราย' },
        { name: 'SGS / TÜV', note: 'ตรวจสอบโดยบุคคลที่สาม' },
        { name: 'DOT / JWL', note: 'ทดสอบน้ำหนักและแรงกระแทกล้อ' },
      ],
    },
    faq: {
      eyebrow: 'คำถามที่พบบ่อย',
      title: 'คำตอบก่อนคุณถาม',
      intro: 'คำถามที่ผู้ซื้อถามมากที่สุดก่อนส่ง RFQ',
      items: [
        { q: 'ยอดสั่งซื้อขั้นต่ำเท่าไร?', a: 'หมวดล้อเริ่มที่ 4 ชิ้นต่อสไตล์ กลุ่มอื่นเริ่ม 1–10 ชิ้น แม่พิมพ์สั่งทำอาจต้องมียอดขั้นต่ำสูงขึ้น' },
        { q: 'ผลิตตามแบบหรือแบรนด์ของฉันได้ไหม?', a: 'ได้ ส่งแบบ 2D/3D หรือตัวอย่างมา เราดูแลแม่พิมพ์ วัสดุ สีเคลือบ สลักโลโก้ และบรรจุภัณฑ์แบรนด์' },
        { q: 'ใช้เวลาจัดส่งนานเท่าไร?', a: 'ระยะเวลาผลิตปกติ 10–20 วันหลังมัดจำ และขนส่งทางเรือ 25–35 วัน ตัวอย่างส่งทางอากาศได้' },
        { q: 'ชำระเงินและเงื่อนไขการค้าอะไร?', a: 'เสนอ EXW, FOB, CIF เงื่อนไขปกติมัดจำ 30% T/T ส่วนที่เหลือเทียบสำเนา B/L คำสั่งซื้อใหญ่ใช้ L/C ได้' },
        { q: 'มีตัวอย่างและรายงานตรวจสอบไหม?', a: 'มี ตัวอย่างก่อนผลิตได้ และทุกชุดส่งมีใบรับรองวัสดุ รายงานขนาด และข้อมูลทดสอบน้ำหนักตามคำขอ' },
      ],
    },
    cta: {
      title: 'ส่ง RFQ รับใบเสนอราคาภายใน 1 วันทำการ',
      body: 'แจ้งรุ่น จำนวน ท่าเรือปลายทาง และความต้องการพิเศษของคุณ',
      primary: 'ส่งคำขอใบเสนอราคา',
      secondary: 'ดูแคตตาล็อกสินค้า',
      note: 'ไม่มีข้อผูกมัด · เซ็น NDA สำหรับแบบสั่งทำได้',
    },
  },
  ar: {
    hero: {
      eyebrow: 'مصنع مباشر لتجارة B2B · OEM / ODM',
      title: 'جنوط ومكوّنات صناعية تُصنع حسب مواصفاتك',
      subtitle:
        'تصنع Meridian جنوط ألمنيوم مطروقة ومشكّلة بالتدفق ومكوّنات صناعية للموزّعين ومتاجر التعديل والعلامات الخاصة. الحد الأدنى 4 قطع مع فحص كامل قبل الشحن.',
      primaryCta: 'اطلب عرض سعر',
      secondaryCta: 'تصفح المنتجات',
      badges: ['ISO 9001', 'CE', 'RoHS', 'تدقيق SGS'],
      trustNote: 'نرد عادةً خلال 4 ساعات عمل',
      imageAlt: 'تصنيع الجنوط والمكوّنات مباشرة من المصنع',
      featuredLabel: 'منتج مميز',
      featuredCta: 'عرض التفاصيل',
      moqShort: (n) => `الحد الأدنى ${n} قطع`,
      fromLabel: 'تبدأ من',
    },
    stats: [
      { value: '+16', label: 'سنة في التصنيع' },
      { value: '12,000 m²', label: 'مساحة المصنع' },
      { value: '+60', label: 'دولة تصدير' },
      { value: '4 قطع', label: 'الحد الأدنى للطلب' },
    ],
    categories: {
      eyebrow: 'فئات المنتجات',
      title: 'اختر خط المنتجات المناسب',
      intro: 'لكل فئة قالب مواصفات خاص بها، فالمعايير التي تراها هي نفسها التي يقارن بها المشترون.',
      allLink: 'عرض جميع المنتجات',
      specCount: (n) => `${n} معيار مواصفات`,
      empty: 'ستظهر فئات المنتجات هنا بعد نشرها في Payload.',
    },
    featured: {
      eyebrow: 'منتجات مميزة',
      title: 'منتجات جاهزة للعرض السعري',
      intro: 'الأسعار والحد الأدنى ومدة التسليم تأتي مباشرة من كتالوج Payload.',
      viewAll: 'عرض جميع المنتجات',
      details: 'عرض التفاصيل',
      moq: (n) => `الحد الأدنى ${n} قطع`,
      priceOnRequest: 'السعر عند الطلب',
    },
    advantages: {
      eyebrow: 'لماذا يختارنا المشترون',
      title: 'عمق تصنيعي وانضباط تصديري',
      intro: 'فريق واحد مسؤول من الرسم الهندسي حتى تحميل الحاوية، لتكون دورة الشراء متوقعة.',
      items: [
        {
          icon: 'custom',
          title: 'هندسة OEM / ODM',
          body: 'من الرسم إلى القالب: القطر ونمط الثقوب والإزاحة والتشطيب والتغليف حسب سوقك.',
        },
        {
          icon: 'test',
          title: 'فحص قبل الشحن',
          body: 'شهادات المواد وفحص الأبعاد واختبار التحميل مع تقارير لكل طلب.',
        },
        {
          icon: 'shipping',
          title: 'مدة تسليم ثابتة',
          body: 'خطوط طرق وتشكيل وتشطيب داخلية تجعل الإنتاج متوقعًا — 10–20 يومًا عادةً.',
        },
        {
          icon: 'shield',
          title: 'شروط تجارة جاهزة للتصدير',
          body: 'عروض EXW / FOB / CIF وتغليف تصديري ومستندات شحن كاملة.',
        },
      ],
    },
    process: {
      eyebrow: 'كيف نعمل',
      title: 'من الاستفسار إلى الشحن في أربع خطوات',
      intro: 'مراحل واضحة ومسؤول تواصل واحد طوال طلبك.',
      stepLabel: (n) => `الخطوة ${n}`,
      steps: [
        { title: 'شاركنا المتطلبات', body: 'أرسل الطراز والأبعاد والكمية والسعر المستهدف أو ارفع الرسم الهندسي.' },
        { title: 'احصل على العرض والعينة', body: 'عرض سعر مفصّل خلال يوم عمل واحد مع إمكانية عينة ما قبل الإنتاج.' },
        { title: 'اعتماد الإنتاج', body: 'اعتماد القالب وأول قطعة ثم الإنتاج بالجملة مع تقارير الفحص.' },
        { title: 'الشحن والمستندات', body: 'تغليف تصديري وحجز شحن ومستندات، مع صور التحميل قبل الإرسال.' },
      ],
    },
    applications: {
      eyebrow: 'التطبيقات والقطاعات',
      title: 'مصمّمة لظروف التشغيل الشاقة',
      intro: 'منتجات وتكوينات مناسبة للأسواق والآلات التي تخدمها.',
      items: [
        'السيارات والمركبات الكهربائية',
        'المعدات الصناعية',
        'معالجة المياه',
        'الأغذية والمشروبات',
        'الطاقة والمرافق',
        'العلامات الخاصة OEM',
      ],
    },
    certifications: {
      eyebrow: 'الشهادات والامتثال',
      title: 'جودة موثّقة يمكنك التحقق منها',
      intro: 'الشهادات وتقارير الفحص من طرف ثالث متاحة مع كل عرض سعر.',
      items: [
        { name: 'ISO 9001', note: 'نظام إدارة الجودة' },
        { name: 'ISO 14001', note: 'نظام الإدارة البيئية' },
        { name: 'CE', note: 'المطابقة الأوروبية' },
        { name: 'RoHS', note: 'تقييد المواد الخطرة' },
        { name: 'SGS / TÜV', note: 'فحص طرف ثالث' },
        { name: 'DOT / JWL', note: 'اختبار الحمل والصدمات للجنوط' },
      ],
    },
    faq: {
      eyebrow: 'أسئلة المشترين',
      title: 'إجابات قبل أن تسأل',
      intro: 'أكثر الأسئلة التي يطرحها المشترون قبل إرسال طلب العرض.',
      items: [
        { q: 'ما هو الحد الأدنى للطلب؟', a: 'فئات الجنوط تبدأ من 4 قطع لكل طراز، وخطوط المنتجات الأخرى من 1 إلى 10 وحدات. القوالب المخصصة قد تتطلب حدًا أعلى.' },
        { q: 'هل تصنعون حسب الرسم أو العلامة الخاصة؟', a: 'نعم. أرسل رسومات 2D/3D أو عينة — نتولى القوالب واختيار المواد والتشطيب ونقش الشعار والتغليف.' },
        { q: 'كم تستغرق مدة التسليم؟', a: 'مدة الإنتاج عادةً 10–20 يومًا بعد العربون، إضافة إلى 25–35 يومًا شحنًا بحريًا. تتوفر خيارات جوية وسريعة للعينات.' },
        { q: 'ما شروط الدفع والتجارة المقبولة؟', a: 'نسعّر EXW وFOB وCIF. الشروط المعتادة عربون 30% T/T والباقي مقابل نسخة بوليصة الشحن؛ واعتماد مستندي لأوامر أكبر.' },
        { q: 'هل توفرون عينات وتقارير فحص؟', a: 'نعم. تتوفر عينات ما قبل الإنتاج، وكل شحنة ترافقها شهادات المواد وتقارير الأبعاد وبيانات اختبار الحمل عند الطلب.' },
      ],
    },
    cta: {
      title: 'أرسل طلبك واحصل على عرض سعر خلال يوم عمل واحد',
      body: 'أخبرنا بالطراز والكمية وميناء الوصول وأي متطلبات خاصة.',
      primary: 'أرسل استفسارًا',
      secondary: 'تصفح كتالوج المنتجات',
      note: 'بدون التزام · اتفاقية سرية متاحة للرسومات المخصصة',
    },
  },
}
