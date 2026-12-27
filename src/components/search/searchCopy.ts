import type { Locale } from '@/utilities/locales'

export type SearchPaletteNavItem = {
  id: string
  label: string
  description: string
  href: string
}

export type SearchCopy = {
  triggerLabel: string
  palette: {
    dialogLabel: string
    inputLabel: string
    placeholder: string
    productsGroup: string
    pagesGroup: string
    searchGroup: string
    searchAll: string
    searchAllDescription: string
    noResults: string
    startTyping: string
    footerHint: string
    navItems: SearchPaletteNavItem[]
  }
  page: {
    eyebrow: string
    heading: string
    intro: string
    typeaheadLabel: string
    typeaheadPlaceholder: string
    noSuggestions: string
    searchButton: string
    examplesLabel: string
    examples: string[]
    powerSearchLabel: string
    powerSearchPlaceholder: string
    powerFieldModel: string
    powerFieldModelDescription: string
    powerFieldKeyword: string
    powerFieldKeywordDescription: string
    powerFieldApplication: string
    powerFieldApplicationDescription: string
    powerOperatorContains: string
    powerOperatorIs: string
    resultCount: (count: number) => string
    defaultResultsTitle: string
    resultsFor: (query: string) => string
    keywordsLabel: string
    applicationsLabel: string
    modelLabel: string
    rfqCta: string
    detailCta: string
    clearSearch: string
    emptyTitle: string
    emptyBody: string
  }
}

export const searchCopy: Record<Locale, SearchCopy> = {
  en: {
    triggerLabel: 'Search site',
    palette: {
      dialogLabel: 'Search Meridian',
      inputLabel: 'Search models, keywords and applications',
      placeholder: 'Search models, keywords, applications…',
      productsGroup: 'Products',
      pagesGroup: 'Pages',
      searchGroup: 'Search',
      searchAll: 'Search all results for “{query}”',
      searchAllDescription: 'Open the full search page',
      noResults: 'No results. Try another model, keyword or application.',
      startTyping: 'Start typing to search models, keywords and applications',
      footerHint: '↑↓ navigate · Enter open · Esc close',
      navItems: [
        {
          id: 'nav:search',
          label: 'Site search',
          description: 'Models, keywords & application scenarios',
          href: '/search',
        },
        {
          id: 'nav:products',
          label: 'Products',
          description: 'Industrial pumps, valves, motors and OEM kits',
          href: '/nav-lab#products',
        },
        {
          id: 'nav:factory',
          label: 'Factory strength',
          description: 'Manufacturing base, quality and testing',
          href: '/nav-lab#factory',
        },
        {
          id: 'nav:resources',
          label: 'Resources & support',
          description: 'Shipping, case studies and FAQ',
          href: '/nav-lab#resources',
        },
        {
          id: 'nav:rfq',
          label: 'Request a quote',
          description: 'Open the four-language RFQ form',
          href: '/rfq',
        },
        {
          id: 'nav:lab',
          label: 'Astryx × Payload lab',
          description: 'Product catalog and UI component experiments',
          href: '/astryx-lab',
        },
      ],
    },
    page: {
      eyebrow: 'Site search',
      heading: 'Search models, keywords and applications',
      intro:
        'Search across products by model number, technical keyword or application scenario. Use quick suggestions for direct jumps, structured filters for precise combinations, or press ⌘K / Ctrl K anywhere for the command palette.',
      typeaheadLabel: 'Quick suggestions',
      typeaheadPlaceholder: 'Type a model, keyword or application…',
      noSuggestions: 'No suggestions — press Search to see all matches.',
      searchButton: 'Search',
      examplesLabel: 'Try a search',
      examples: ['PX-200', 'centrifugal pump', 'food processing'],
      powerSearchLabel: 'Structured filters: model, keyword or application scenario',
      powerSearchPlaceholder: 'Filter by model, keyword or application scenario…',
      powerFieldModel: 'Model',
      powerFieldModelDescription: 'Part number or model series',
      powerFieldKeyword: 'Keyword',
      powerFieldKeywordDescription: 'Material, synonym or feature',
      powerFieldApplication: 'Application scenario',
      powerFieldApplicationDescription: 'Where the product is used',
      powerOperatorContains: 'contains',
      powerOperatorIs: 'is',
      resultCount: (count) => `${count} matching product${count === 1 ? '' : 's'}`,
      defaultResultsTitle: 'All products',
      resultsFor: (query) => `Results for “${query}”`,
      keywordsLabel: 'Keywords',
      applicationsLabel: 'Applications',
      modelLabel: 'Model',
      rfqCta: 'Request a quote',
      detailCta: 'View details',
      clearSearch: 'Clear search',
      emptyTitle: 'No matching products',
      emptyBody: 'Try a different model number, keyword or application scenario.',
    },
  },
  zh: {
    triggerLabel: '搜索全站',
    palette: {
      dialogLabel: '搜索 Meridian',
      inputLabel: '搜索型号、关键词和应用场景',
      placeholder: '搜索型号、关键词、应用场景…',
      productsGroup: '产品',
      pagesGroup: '页面',
      searchGroup: '搜索',
      searchAll: '查看“{query}”的全部结果',
      searchAllDescription: '打开完整搜索页',
      noResults: '没有匹配结果，试试其他型号、关键词或应用场景。',
      startTyping: '输入型号、关键词或应用场景开始搜索',
      footerHint: '↑↓ 选择 · Enter 打开 · Esc 关闭',
      navItems: [
        {
          id: 'nav:search',
          label: '全站搜索',
          description: '型号、关键词与应用场景',
          href: '/search',
        },
        {
          id: 'nav:products',
          label: '产品分类',
          description: '工业泵、阀门、电机与 OEM 定制套件',
          href: '/nav-lab#products',
        },
        {
          id: 'nav:factory',
          label: '工厂实力',
          description: '生产基地、质量与测试能力',
          href: '/nav-lab#factory',
        },
        {
          id: 'nav:resources',
          label: '资源与支持',
          description: '物流条款、客户案例与常见问题',
          href: '/nav-lab#resources',
        },
        {
          id: 'nav:rfq',
          label: '提交询盘',
          description: '打开四语言 RFQ 表单',
          href: '/rfq',
        },
        {
          id: 'nav:lab',
          label: 'Astryx × Payload 实验页',
          description: '产品目录与 UI 组件实验',
          href: '/astryx-lab',
        },
      ],
    },
    page: {
      eyebrow: '全站搜索',
      heading: '搜索型号、关键词与应用场景',
      intro:
        '按型号、技术关键词或应用场景搜索产品。可用搜索建议快速定位，用结构化筛选组合精确条件，或在任意页面按 ⌘K / Ctrl K 打开命令面板。',
      typeaheadLabel: '快速搜索建议',
      typeaheadPlaceholder: '输入型号、关键词或应用场景…',
      noSuggestions: '没有匹配建议——点击搜索查看结果。',
      searchButton: '搜索',
      examplesLabel: '试试搜索',
      examples: ['PX-200', '离心泵', '食品加工'],
      powerSearchLabel: '结构化筛选：型号、关键词或应用场景',
      powerSearchPlaceholder: '按型号、关键词或应用场景筛选…',
      powerFieldModel: '型号',
      powerFieldModelDescription: '料号或型号系列',
      powerFieldKeyword: '关键词',
      powerFieldKeywordDescription: '材质、同义词或产品特性',
      powerFieldApplication: '应用场景',
      powerFieldApplicationDescription: '产品的使用场景',
      powerOperatorContains: '包含',
      powerOperatorIs: '匹配',
      resultCount: (count) => `找到 ${count} 个产品`,
      defaultResultsTitle: '全部产品',
      resultsFor: (query) => `“${query}”的搜索结果`,
      keywordsLabel: '关键词',
      applicationsLabel: '应用场景',
      modelLabel: '型号',
      rfqCta: '获取报价',
      detailCta: '查看详情',
      clearSearch: '清除搜索',
      emptyTitle: '没有找到匹配产品',
      emptyBody: '试试其他型号、关键词或应用场景。',
    },
  },
  th: {
    triggerLabel: 'ค้นหาทั้งเว็บไซต์',
    palette: {
      dialogLabel: 'ค้นหา Meridian',
      inputLabel: 'ค้นหารุ่น คำค้น และสถานการณ์ใช้งาน',
      placeholder: 'ค้นหารุ่น คำค้น สถานการณ์ใช้งาน…',
      productsGroup: 'ผลิตภัณฑ์',
      pagesGroup: 'หน้าเว็บ',
      searchGroup: 'การค้นหา',
      searchAll: 'ดูผลลัพธ์ทั้งหมดสำหรับ “{query}”',
      searchAllDescription: 'เปิดหน้าค้นหาแบบเต็ม',
      noResults: 'ไม่พบผลลัพธ์ ลองรุ่น คำค้น หรือสถานการณ์ใช้งานอื่น',
      startTyping: 'เริ่มพิมพ์เพื่อค้นหารุ่น คำค้น และสถานการณ์ใช้งาน',
      footerHint: '↑↓ เลือก · Enter เปิด · Esc ปิด',
      navItems: [
        {
          id: 'nav:search',
          label: 'ค้นหาทั้งเว็บไซต์',
          description: 'รุ่น คำค้น และสถานการณ์ใช้งาน',
          href: '/search',
        },
        {
          id: 'nav:products',
          label: 'ผลิตภัณฑ์',
          description: 'ปั๊ม วาล์ว มอเตอร์ และชุด OEM',
          href: '/nav-lab#products',
        },
        {
          id: 'nav:factory',
          label: 'ศักยภาพโรงงาน',
          description: 'ฐานการผลิต คุณภาพ และการทดสอบ',
          href: '/nav-lab#factory',
        },
        {
          id: 'nav:resources',
          label: 'แหล่งข้อมูลและฝ่ายสนับสนุน',
          description: 'การจัดส่ง กรณีศึกษา และคำถามที่พบบ่อย',
          href: '/nav-lab#resources',
        },
        {
          id: 'nav:rfq',
          label: 'ขอใบเสนอราคา',
          description: 'เปิดฟอร์ม RFQ สี่ภาษา',
          href: '/rfq',
        },
        {
          id: 'nav:lab',
          label: 'ห้องทดลอง Astryx × Payload',
          description: 'แคตตาล็อกผลิตภัณฑ์และการทดลองคอมโพเนนต์ UI',
          href: '/astryx-lab',
        },
      ],
    },
    page: {
      eyebrow: 'ค้นหาทั้งเว็บไซต์',
      heading: 'ค้นหารุ่น คำค้น และสถานการณ์ใช้งาน',
      intro:
        'ค้นหาผลิตภัณฑ์ตามหมายเลขรุ่น คำค้นทางเทคนิค หรือสถานการณ์ใช้งาน ใช้คำแนะนำเพื่อไปยังผลลัพธ์ที่ต้องการ ใช้ตัวกรองแบบมีโครงสร้างเพื่อรวมเงื่อนไข หรือกด ⌘K / Ctrl K ที่หน้าใดก็ได้เพื่อเปิดชุดคำสั่งค้นหา',
      typeaheadLabel: 'คำแนะนำการค้นหาด่วน',
      typeaheadPlaceholder: 'พิมพ์รุ่น คำค้น หรือสถานการณ์ใช้งาน…',
      noSuggestions: 'ไม่มีคำแนะนำ — กดค้นหาเพื่อดูผลลัพธ์ทั้งหมด',
      searchButton: 'ค้นหา',
      examplesLabel: 'ลองค้นหา',
      examples: ['PX-200', 'ปั๊มแรงเหวี่ยง', 'การแปรรูปอาหาร'],
      powerSearchLabel: 'ตัวกรองแบบมีโครงสร้าง: รุ่น คำค้น หรือสถานการณ์ใช้งาน',
      powerSearchPlaceholder: 'กรองตามรุ่น คำค้น หรือสถานการณ์ใช้งาน…',
      powerFieldModel: 'รุ่น',
      powerFieldModelDescription: 'หมายเลขชิ้นส่วนหรือซีรีส์รุ่น',
      powerFieldKeyword: 'คำค้น',
      powerFieldKeywordDescription: 'วัสดุ คำพ้อง หรือคุณสมบัติ',
      powerFieldApplication: 'สถานการณ์ใช้งาน',
      powerFieldApplicationDescription: 'สถานที่ใช้งานผลิตภัณฑ์',
      powerOperatorContains: 'มีคำว่า',
      powerOperatorIs: 'ตรงกับ',
      resultCount: (count) => `พบ ${count} รายการที่ตรงกัน`,
      defaultResultsTitle: 'ผลิตภัณฑ์ทั้งหมด',
      resultsFor: (query) => `ผลการค้นหาสำหรับ “${query}”`,
      keywordsLabel: 'คำค้น',
      applicationsLabel: 'สถานการณ์ใช้งาน',
      modelLabel: 'รุ่น',
      rfqCta: 'ขอใบเสนอราคา',
      detailCta: 'ดูรายละเอียด',
      clearSearch: 'ล้างการค้นหา',
      emptyTitle: 'ไม่พบผลิตภัณฑ์ที่ตรงกัน',
      emptyBody: 'ลองหมายเลขรุ่น คำค้น หรือสถานการณ์ใช้งานอื่น',
    },
  },
  ar: {
    triggerLabel: 'بحث في الموقع',
    palette: {
      dialogLabel: 'البحث في Meridian',
      inputLabel: 'ابحث عن الطراز أو الكلمة المفتاحية أو سيناريو الاستخدام',
      placeholder: 'ابحث عن طراز أو كلمة مفتاحية أو سيناريو استخدام…',
      productsGroup: 'المنتجات',
      pagesGroup: 'الصفحات',
      searchGroup: 'بحث',
      searchAll: 'عرض كل نتائج “{query}”',
      searchAllDescription: 'فتح صفحة البحث الكاملة',
      noResults: 'لا توجد نتائج. جرّب طرازًا أو كلمة مفتاحية أو سيناريو استخدام آخر.',
      startTyping: 'ابدأ الكتابة للبحث عن الطرازات والكلمات المفتاحية وسيناريوهات الاستخدام',
      footerHint: '↑↓ للتنقل · Enter للفتح · Esc للإغلاق',
      navItems: [
        {
          id: 'nav:search',
          label: 'بحث الموقع',
          description: 'الطرازات والكلمات المفتاحية وسيناريوهات الاستخدام',
          href: '/search',
        },
        {
          id: 'nav:products',
          label: 'المنتجات',
          description: 'المضخات والصمامات والمحركات وأطقم OEM',
          href: '/nav-lab#products',
        },
        {
          id: 'nav:factory',
          label: 'قوة المصنع',
          description: 'قاعدة التصنيع والجودة والاختبار',
          href: '/nav-lab#factory',
        },
        {
          id: 'nav:resources',
          label: 'الموارد والدعم',
          description: 'الشحن ودراسات الحالة والأسئلة الشائعة',
          href: '/nav-lab#resources',
        },
        {
          id: 'nav:rfq',
          label: 'اطلب عرض سعر',
          description: 'افتح نموذج RFQ بأربع لغات',
          href: '/rfq',
        },
        {
          id: 'nav:lab',
          label: 'مختبر Astryx × Payload',
          description: 'كتالوج المنتجات وتجارب مكونات الواجهة',
          href: '/astryx-lab',
        },
      ],
    },
    page: {
      eyebrow: 'بحث الموقع',
      heading: 'ابحث عن الطراز أو الكلمة المفتاحية أو سيناريو الاستخدام',
      intro:
        'ابحث في المنتجات حسب رقم الطراز أو الكلمة المفتاحية التقنية أو سيناريو الاستخدام. استخدم الاقتراحات السريعة للانتقال المباشر، أو عوامل التصفية المنظمة لدمج الشروط بدقة، أو اضغط ⌘K / Ctrl K في أي صفحة لفتح لوحة الأوامر.',
      typeaheadLabel: 'اقتراحات سريعة',
      typeaheadPlaceholder: 'اكتب طرازًا أو كلمة مفتاحية أو سيناريو استخدام…',
      noSuggestions: 'لا توجد اقتراحات — اضغط بحث لعرض كل النتائج.',
      searchButton: 'بحث',
      examplesLabel: 'جرّب البحث',
      examples: ['PX-200', 'مضخة طرد مركزي', 'تصنيع الأغذية'],
      powerSearchLabel: 'عوامل تصفية منظمة: الطراز أو الكلمة المفتاحية أو سيناريو الاستخدام',
      powerSearchPlaceholder: 'صفِّ حسب الطراز أو الكلمة المفتاحية أو سيناريو الاستخدام…',
      powerFieldModel: 'الطراز',
      powerFieldModelDescription: 'رقم القطعة أو سلسلة الطراز',
      powerFieldKeyword: 'الكلمة المفتاحية',
      powerFieldKeywordDescription: 'المادة أو المرادف أو الميزة',
      powerFieldApplication: 'سيناريو الاستخدام',
      powerFieldApplicationDescription: 'مكان استخدام المنتج',
      powerOperatorContains: 'يحتوي على',
      powerOperatorIs: 'مطابق',
      resultCount: (count) => `${count} من المنتجات المطابقة`,
      defaultResultsTitle: 'جميع المنتجات',
      resultsFor: (query) => `نتائج البحث عن “${query}”`,
      keywordsLabel: 'الكلمات المفتاحية',
      applicationsLabel: 'سيناريوهات الاستخدام',
      modelLabel: 'الطراز',
      rfqCta: 'اطلب عرض سعر',
      detailCta: 'عرض التفاصيل',
      clearSearch: 'مسح البحث',
      emptyTitle: 'لا توجد منتجات مطابقة',
      emptyBody: 'جرّب رقم طراز أو كلمة مفتاحية أو سيناريو استخدام آخر.',
    },
  },
}
