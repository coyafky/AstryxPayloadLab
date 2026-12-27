import type { Locale } from '@/utilities/locales'

export type CatalogCopy = {
  breadcrumbLabel: string
  home: string
  products: string
  compare: string
  eyebrow: string
  heading: string
  intro: string
  searchLabel: string
  searchPlaceholder: string
  categoryLabel: string
  allCategories: string
  filtersTitle: string
  filtersToggle: string
  filtersSelected: (n: number) => string
  sortLabel: string
  sorts: {
    recommended: string
    priceAsc: string
    priceDesc: string
    moqAsc: string
  }
  results: (n: number) => string
  clearFilters: string
  emptyTitle: string
  emptyBody: string
  viewDetails: string
  moq: (n: number) => string
  priceOnRequest: string
  compareAdd: string
  compareAdded: string
  compareTrayLabel: string
  compareSelected: (n: number, max: number) => string
  compareClear: string
  compareOpen: (n: number) => string
  compareLimit: (max: number) => string
  comparePage: {
    metaTitle: string
    eyebrow: string
    heading: string
    intro: string
    legend: string
    differs: string
    back: string
    emptyTitle: string
    emptyBody: string
    emptyAction: string
    requestQuote: string
    specColumn: string
    rows: {
      model: string
      category: string
      price: string
      moq: string
      leadTime: string
    }
    moqValue: (n: number) => string
    priceOnRequest: string
    none: string
  }
}

export const catalogCopy: Record<Locale, CatalogCopy> = {
  en: {
    breadcrumbLabel: 'Breadcrumb',
    home: 'Home',
    products: 'Products',
    compare: 'Compare',
    eyebrow: 'Product center',
    heading: 'Products',
    intro:
      'Filter by category and specification, then send one RFQ to the factory. Every product below is managed in Payload.',
    searchLabel: 'Search products',
    searchPlaceholder: 'Search model, name or keyword',
    categoryLabel: 'Product category',
    allCategories: 'All products',
    filtersTitle: 'Filter by specification',
    filtersToggle: 'Filters',
    filtersSelected: (n) => `${n} selected`,
    sortLabel: 'Sort by',
    sorts: {
      recommended: 'Recommended',
      priceAsc: 'Price: low to high',
      priceDesc: 'Price: high to low',
      moqAsc: 'MOQ: low to high',
    },
    results: (n) => `${n} products found`,
    clearFilters: 'Clear all filters',
    emptyTitle: 'No products match these filters',
    emptyBody: 'Try removing a filter or searching a different model.',
    viewDetails: 'View details',
    moq: (n) => `MOQ ${n} pcs`,
    priceOnRequest: 'Price on request',
    compareAdd: 'Compare',
    compareAdded: 'In compare',
    compareTrayLabel: 'Selected products for comparison',
    compareSelected: (n, max) => `${n} of ${max} selected`,
    compareClear: 'Clear',
    compareOpen: (n) => `Compare (${n})`,
    compareLimit: (max) => `You can compare up to ${max} products`,
    comparePage: {
      metaTitle: 'Product comparison',
      eyebrow: 'Product comparison',
      heading: 'Side-by-side comparison',
      intro: 'Compare specifications, price, MOQ and lead time for your shortlist.',
      legend: 'Highlighted rows differ between the selected products.',
      differs: 'Differs',
      back: 'Back to products',
      emptyTitle: 'No products selected for comparison',
      emptyBody: 'Pick up to four products in the product list to compare them side by side.',
      emptyAction: 'Browse products',
      requestQuote: 'Request a quote',
      specColumn: 'Specification',
      rows: {
        model: 'Model',
        category: 'Category',
        price: 'Price',
        moq: 'MOQ',
        leadTime: 'Lead time',
      },
      moqValue: (n) => `${n} pcs`,
      priceOnRequest: 'Price on request',
      none: '—',
    },
  },
  zh: {
    breadcrumbLabel: '面包屑导航',
    home: '首页',
    products: '产品中心',
    compare: '产品对比',
    eyebrow: '产品中心',
    heading: '产品中心',
    intro: '按品类与规格筛选，一次向工厂发出询盘。以下产品全部由 Payload 管理。',
    searchLabel: '搜索产品',
    searchPlaceholder: '搜索型号、名称或关键词',
    categoryLabel: '产品品类',
    allCategories: '全部产品',
    filtersTitle: '按规格筛选',
    filtersToggle: '筛选',
    filtersSelected: (n) => `已选 ${n} 项`,
    sortLabel: '排序方式',
    sorts: {
      recommended: '推荐排序',
      priceAsc: '价格：从低到高',
      priceDesc: '价格：从高到低',
      moqAsc: '起订量：从低到高',
    },
    results: (n) => `找到 ${n} 款产品`,
    clearFilters: '清除全部筛选',
    emptyTitle: '没有符合筛选条件的产品',
    emptyBody: '可以尝试取消一个筛选条件，或换一个型号搜索。',
    viewDetails: '查看详情',
    moq: (n) => `起订 ${n} 件`,
    priceOnRequest: '价格面议',
    compareAdd: '加入对比',
    compareAdded: '已加入对比',
    compareTrayLabel: '已选对比产品',
    compareSelected: (n, max) => `已选 ${n} / ${max}`,
    compareClear: '清空',
    compareOpen: (n) => `产品对比（${n}）`,
    compareLimit: (max) => `最多可对比 ${max} 款产品`,
    comparePage: {
      metaTitle: '产品对比',
      eyebrow: '产品对比',
      heading: '多款产品并排对比',
      intro: '把你关注的产品放在一起，对比规格、价格、起订量与交期。',
      legend: '高亮行表示所选产品之间存在差异。',
      differs: '有差异',
      back: '返回产品中心',
      emptyTitle: '还没有选择要对比的产品',
      emptyBody: '在产品列表最多选择 4 款产品，即可并排对比。',
      emptyAction: '浏览产品',
      requestQuote: '获取报价',
      specColumn: '规格参数',
      rows: {
        model: '型号',
        category: '品类',
        price: '价格',
        moq: '最小起订量',
        leadTime: '交期',
      },
      moqValue: (n) => `${n} 件`,
      priceOnRequest: '价格面议',
      none: '—',
    },
  },
  th: {
    breadcrumbLabel: 'เส้นทางนำทาง',
    home: 'หน้าแรก',
    products: 'สินค้า',
    compare: 'เปรียบเทียบ',
    eyebrow: 'ศูนย์สินค้า',
    heading: 'สินค้า',
    intro: 'กรองตามหมวดหมู่และสเปก แล้วส่งคำขอใบเสนอราคาถึงโรงงานได้ในครั้งเดียว สินค้าทั้งหมดจัดการผ่าน Payload',
    searchLabel: 'ค้นหาสินค้า',
    searchPlaceholder: 'ค้นหารุ่น ชื่อ หรือคำค้น',
    categoryLabel: 'หมวดหมู่สินค้า',
    allCategories: 'สินค้าทั้งหมด',
    filtersTitle: 'กรองตามสเปก',
    filtersToggle: 'ตัวกรอง',
    filtersSelected: (n) => `เลือกแล้ว ${n} รายการ`,
    sortLabel: 'เรียงตาม',
    sorts: {
      recommended: 'แนะนำ',
      priceAsc: 'ราคา: ต่ำไปสูง',
      priceDesc: 'ราคา: สูงไปต่ำ',
      moqAsc: 'ขั้นต่ำ: ต่ำไปสูง',
    },
    results: (n) => `พบ ${n} รายการ`,
    clearFilters: 'ล้างตัวกรองทั้งหมด',
    emptyTitle: 'ไม่พบสินค้าที่ตรงกับตัวกรอง',
    emptyBody: 'ลองเอาตัวกรองออก หรือค้นหารุ่นอื่น',
    viewDetails: 'ดูรายละเอียด',
    moq: (n) => `ขั้นต่ำ ${n} ชิ้น`,
    priceOnRequest: 'สอบถามราคา',
    compareAdd: 'เปรียบเทียบ',
    compareAdded: 'อยู่ในรายการเปรียบเทียบ',
    compareTrayLabel: 'สินค้าที่เลือกเปรียบเทียบ',
    compareSelected: (n, max) => `เลือก ${n} จาก ${max}`,
    compareClear: 'ล้าง',
    compareOpen: (n) => `เปรียบเทียบ (${n})`,
    compareLimit: (max) => `เปรียบเทียบได้สูงสุด ${max} รายการ`,
    comparePage: {
      metaTitle: 'เปรียบเทียบสินค้า',
      eyebrow: 'เปรียบเทียบสินค้า',
      heading: 'เปรียบเทียบเคียงข้างกัน',
      intro: 'เปรียบเทียบสเปก ราคา ขั้นต่ำ และระยะเวลาส่งมอบของสินค้าที่คุณสนใจ',
      legend: 'แถวที่ไฮไลต์คือสเปกที่ต่างกันระหว่างสินค้า',
      differs: 'ต่างกัน',
      back: 'กลับไปหน้าสินค้า',
      emptyTitle: 'ยังไม่ได้เลือกสินค้าที่จะเปรียบเทียบ',
      emptyBody: 'เลือกสินค้าได้ถึง 4 รายการจากหน้าสินค้าเพื่อเปรียบเทียบเคียงข้างกัน',
      emptyAction: 'ดูสินค้า',
      requestQuote: 'ขอใบเสนอราคา',
      specColumn: 'สเปก',
      rows: {
        model: 'รุ่น',
        category: 'หมวดหมู่',
        price: 'ราคา',
        moq: 'ยอดสั่งขั้นต่ำ',
        leadTime: 'ระยะเวลาส่งมอบ',
      },
      moqValue: (n) => `${n} ชิ้น`,
      priceOnRequest: 'สอบถามราคา',
      none: '—',
    },
  },
  ar: {
    breadcrumbLabel: 'مسار التنقل',
    home: 'الرئيسية',
    products: 'المنتجات',
    compare: 'مقارنة',
    eyebrow: 'مركز المنتجات',
    heading: 'المنتجات',
    intro: 'صفِّ حسب الفئة والمواصفات ثم أرسل طلب عرض واحد إلى المصنع. جميع المنتجات أدناه مُدارة في Payload.',
    searchLabel: 'ابحث في المنتجات',
    searchPlaceholder: 'ابحث بالطراز أو الاسم أو الكلمة المفتاحية',
    categoryLabel: 'فئة المنتجات',
    allCategories: 'جميع المنتجات',
    filtersTitle: 'تصفية حسب المواصفات',
    filtersToggle: 'عوامل التصفية',
    filtersSelected: (n) => `تم اختيار ${n}`,
    sortLabel: 'ترتيب حسب',
    sorts: {
      recommended: 'موصى به',
      priceAsc: 'السعر: من الأقل إلى الأعلى',
      priceDesc: 'السعر: من الأعلى إلى الأقل',
      moqAsc: 'الحد الأدنى: من الأقل إلى الأعلى',
    },
    results: (n) => `تم العثور على ${n} منتجًا`,
    clearFilters: 'مسح كل التصفية',
    emptyTitle: 'لا توجد منتجات تطابق هذه العوامل',
    emptyBody: 'جرّب إزالة عامل تصفية أو البحث عن طراز آخر.',
    viewDetails: 'عرض التفاصيل',
    moq: (n) => `الحد الأدنى ${n} قطع`,
    priceOnRequest: 'السعر عند الطلب',
    compareAdd: 'قارن',
    compareAdded: 'في المقارنة',
    compareTrayLabel: 'المنتجات المختارة للمقارنة',
    compareSelected: (n, max) => `${n} من ${max} محددة`,
    compareClear: 'مسح',
    compareOpen: (n) => `قارن (${n})`,
    compareLimit: (max) => `يمكنك مقارنة حتى ${max} منتجات`,
    comparePage: {
      metaTitle: 'مقارنة المنتجات',
      eyebrow: 'مقارنة المنتجات',
      heading: 'مقارنة جنبًا إلى جنب',
      intro: 'قارن المواصفات والسعر والحد الأدنى ومدة التسليم لمنتجاتك المختارة.',
      legend: 'الصفوف المُميَّزة تختلف بين المنتجات المختارة.',
      differs: 'مختلف',
      back: 'العودة إلى المنتجات',
      emptyTitle: 'لم يتم اختيار منتجات للمقارنة',
      emptyBody: 'اختر حتى أربعة منتجات من قائمة المنتجات لمقارنتها جنبًا إلى جنب.',
      emptyAction: 'تصفح المنتجات',
      requestQuote: 'اطلب عرض سعر',
      specColumn: 'المواصفة',
      rows: {
        model: 'الطراز',
        category: 'الفئة',
        price: 'السعر',
        moq: 'الحد الأدنى للطلب',
        leadTime: 'مدة التسليم',
      },
      moqValue: (n) => `${n} قطع`,
      priceOnRequest: 'السعر عند الطلب',
      none: '—',
    },
  },
}
