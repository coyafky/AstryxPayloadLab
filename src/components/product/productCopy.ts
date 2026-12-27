import type { Locale } from '@/utilities/locales'

export type ProductCopy = {
  breadcrumbLabel: string
  home: string
  products: string
  gallery: {
    photos: string
    video: string
    prev: string
    next: string
    openLightbox: string
    favoriteAdd: string
    favoriteRemove: string
    share: string
    linkCopied: string
    compare: string
    compared: string
    imageAlt: (name: string, index: number) => string
    counter: (current: number, total: number) => string
    videoTitle: string
    videoBody: string
    videoCta: string
  }
  info: {
    sold: (count: number) => string
    noReviews: string
    moqPrefix: string
    pieces: string
    selectedLabel: string
    customizationTitle: string
    leadTimeLabel: string
    quantityLabel: string
    rfqCta: string
    contactCta: string
    responseNote: string
    verifiedBadge: string
  }
  supplier: {
    badge: string
    companyName: string
    meta: string
    metrics: Array<{ value: string; label: string }>
    vettingLabel: string
    vettingLink: string
  }
  sections: {
    overviewTitle: string
    specsTitle: string
    keyAttributesTitle: string
    keywordsLabel: string
    applicationsLabel: string
    tradeTitle: string
    tradeRows: Array<{ label: string; value: string }>
    relatedTitle: string
    relatedCta: string
  }
}

export const productCopy: Record<Locale, ProductCopy> = {
  en: {
    breadcrumbLabel: 'Breadcrumb',
    home: 'Home',
    products: 'Products',
    gallery: {
      photos: 'Photos',
      video: 'Video',
      prev: 'Previous image',
      next: 'Next image',
      openLightbox: 'View larger image',
      favoriteAdd: 'Add to favorites',
      favoriteRemove: 'Remove from favorites',
      share: 'Share product',
      linkCopied: 'Link copied',
      compare: 'Compare',
      compared: 'Added to compare',
      imageAlt: (name, index) => `${name} — image ${index + 1}`,
      counter: (current, total) => `${current} / ${total}`,
      videoTitle: 'Factory tour video',
      videoBody:
        'A walkthrough of the production line and testing process is available on request for qualified buyers.',
      videoCta: 'Request the factory video',
    },
    info: {
      sold: (count) => `${count} sold`,
      noReviews: 'No reviews yet',
      moqPrefix: 'Minimum order quantity:',
      pieces: 'pieces',
      selectedLabel: 'Selected:',
      customizationTitle: 'Customization options',
      leadTimeLabel: 'Lead time',
      quantityLabel: 'Quantity',
      rfqCta: 'Request a quote',
      contactCta: 'Contact supplier',
      responseNote: 'Typical reply within 2 hours (demo)',
      verifiedBadge: 'Verified supplier (demo)',
    },
    supplier: {
      badge: 'Supplier profile',
      companyName: 'Meridian Demo Manufacturing Co., Ltd.',
      meta: 'CN · 12 yrs · Manufacturer & trading company (demo)',
      metrics: [
        { value: '$200K–$500K', label: 'Online revenue' },
        { value: '≤2h', label: 'Response time' },
        { value: '98.6%', label: 'On-time dispatch' },
        { value: '4.8/5', label: 'Supplier rating' },
      ],
      vettingLabel: 'Supplier vetting',
      vettingLink: 'View factory profile',
    },
    sections: {
      overviewTitle: 'Product overview',
      specsTitle: 'Specifications',
      keyAttributesTitle: 'Key attributes',
      keywordsLabel: 'Keywords',
      applicationsLabel: 'Application scenarios',
      tradeTitle: 'Trade & delivery',
      tradeRows: [
        { label: 'Packaging', value: 'Export carton / wooden pallet' },
        { label: 'Shipping terms', value: 'EXW / FOB / CIF / DDP' },
        { label: 'Payment', value: 'T/T, L/C, Trade Assurance (demo)' },
      ],
      relatedTitle: 'Related products',
      relatedCta: 'View details',
    },
  },
  zh: {
    breadcrumbLabel: '面包屑导航',
    home: '首页',
    products: '产品分类',
    gallery: {
      photos: '图片',
      video: '视频',
      prev: '上一张',
      next: '下一张',
      openLightbox: '查看大图',
      favoriteAdd: '加入收藏',
      favoriteRemove: '取消收藏',
      share: '分享产品',
      linkCopied: '链接已复制',
      compare: '加入对比',
      compared: '已加入对比',
      imageAlt: (name, index) => `${name} — 第 ${index + 1} 张图`,
      counter: (current, total) => `${current} / ${total}`,
      videoTitle: '工厂参观视频',
      videoBody: '如需观看产线与测试流程介绍，可联系销售团队获取工厂视频。',
      videoCta: '获取工厂视频',
    },
    info: {
      sold: (count) => `已售 ${count} 件`,
      noReviews: '暂无评价',
      moqPrefix: '最小起订量：',
      pieces: '件',
      selectedLabel: '已选：',
      customizationTitle: '定制选项',
      leadTimeLabel: '交期',
      quantityLabel: '采购数量',
      rfqCta: '获取报价',
      contactCta: '联系供应商',
      responseNote: '通常 2 小时内回复（演示）',
      verifiedBadge: '认证供应商（演示）',
    },
    supplier: {
      badge: '供应商档案',
      companyName: 'Meridian 演示制造有限公司',
      meta: '中国 · 12 年 · 生产与贸易一体（演示）',
      metrics: [
        { value: '$200K–$500K', label: '线上营收' },
        { value: '≤2h', label: '响应时间' },
        { value: '98.6%', label: '准时发货率' },
        { value: '4.8/5', label: '供应商评分' },
      ],
      vettingLabel: '供应商审核',
      vettingLink: '查看工厂档案',
    },
    sections: {
      overviewTitle: '产品概览',
      specsTitle: '规格参数',
      keyAttributesTitle: '核心参数',
      keywordsLabel: '关键词',
      applicationsLabel: '应用场景',
      tradeTitle: '贸易与交付',
      tradeRows: [
        { label: '包装', value: '出口纸箱 / 木托盘' },
        { label: '贸易条款', value: 'EXW / FOB / CIF / DDP' },
        { label: '付款方式', value: 'T/T、L/C、信保交易（演示）' },
      ],
      relatedTitle: '相关产品',
      relatedCta: '查看详情',
    },
  },
  th: {
    breadcrumbLabel: 'เส้นทางนำทาง',
    home: 'หน้าแรก',
    products: 'ผลิตภัณฑ์',
    gallery: {
      photos: 'รูปภาพ',
      video: 'วิดีโอ',
      prev: 'รูปก่อนหน้า',
      next: 'รูปถัดไป',
      openLightbox: 'ดูรูปขนาดใหญ่',
      favoriteAdd: 'เพิ่มในรายการโปรด',
      favoriteRemove: 'ลบออกจากรายการโปรด',
      share: 'แชร์ผลิตภัณฑ์',
      linkCopied: 'คัดลอกลิงก์แล้ว',
      compare: 'เพิ่มเพื่อเปรียบเทียบ',
      compared: 'เพิ่มในรายการเปรียบเทียบแล้ว',
      imageAlt: (name, index) => `${name} — รูปที่ ${index + 1}`,
      counter: (current, total) => `${current} / ${total}`,
      videoTitle: 'วิดีโอทัวร์โรงงาน',
      videoBody: 'ผู้ซื้อที่ผ่านการคัดกรองสามารถขอชมวิดีโอสายการผลิตและขั้นตอนการทดสอบได้',
      videoCta: 'ขอวิดีโอโรงงาน',
    },
    info: {
      sold: (count) => `ขายแล้ว ${count} ชิ้น`,
      noReviews: 'ยังไม่มีรีวิว',
      moqPrefix: 'จำนวนสั่งซื้อขั้นต่ำ:',
      pieces: 'ชิ้น',
      selectedLabel: 'ที่เลือก:',
      customizationTitle: 'ตัวเลือกการปรับแต่ง',
      leadTimeLabel: 'ระยะเวลาส่งมอบ',
      quantityLabel: 'จำนวน',
      rfqCta: 'ขอใบเสนอราคา',
      contactCta: 'ติดต่อผู้ขาย',
      responseNote: 'ตอบกลับภายใน 2 ชั่วโมงโดยทั่วไป (สาธิต)',
      verifiedBadge: 'ผู้ขายที่ได้รับการยืนยัน (สาธิต)',
    },
    supplier: {
      badge: 'โปรไฟล์ผู้ขาย',
      companyName: 'Meridian Demo Manufacturing Co., Ltd.',
      meta: 'จีน · 12 ปี · ผู้ผลิตและบริษัทการค้า (สาธิต)',
      metrics: [
        { value: '$200K–$500K', label: 'รายได้ออนไลน์' },
        { value: '≤2h', label: 'เวลาตอบกลับ' },
        { value: '98.6%', label: 'จัดส่งตรงเวลา' },
        { value: '4.8/5', label: 'คะแนนผู้ขาย' },
      ],
      vettingLabel: 'การตรวจสอบผู้ขาย',
      vettingLink: 'ดูโปรไฟล์โรงงาน',
    },
    sections: {
      overviewTitle: 'ภาพรวมผลิตภัณฑ์',
      specsTitle: 'ข้อมูลจำเพาะ',
      keyAttributesTitle: 'คุณสมบัติหลัก',
      keywordsLabel: 'คำค้น',
      applicationsLabel: 'สถานการณ์ใช้งาน',
      tradeTitle: 'การค้าและการจัดส่ง',
      tradeRows: [
        { label: 'บรรจุภัณฑ์', value: 'กล่องส่งออก / พาเลทไม้' },
        { label: 'เงื่อนไขการจัดส่ง', value: 'EXW / FOB / CIF / DDP' },
        { label: 'การชำระเงิน', value: 'T/T, L/C, Trade Assurance (สาธิต)' },
      ],
      relatedTitle: 'ผลิตภัณฑ์ที่เกี่ยวข้อง',
      relatedCta: 'ดูรายละเอียด',
    },
  },
  ar: {
    breadcrumbLabel: 'مسار التنقل',
    home: 'الرئيسية',
    products: 'المنتجات',
    gallery: {
      photos: 'الصور',
      video: 'الفيديو',
      prev: 'الصورة السابقة',
      next: 'الصورة التالية',
      openLightbox: 'عرض صورة أكبر',
      favoriteAdd: 'إضافة إلى المفضلة',
      favoriteRemove: 'إزالة من المفضلة',
      share: 'مشاركة المنتج',
      linkCopied: 'تم نسخ الرابط',
      compare: 'أضف للمقارنة',
      compared: 'تمت الإضافة للمقارنة',
      imageAlt: (name, index) => `${name} — الصورة ${index + 1}`,
      counter: (current, total) => `${current} / ${total}`,
      videoTitle: 'فيديو جولة المصنع',
      videoBody: 'يمكن للمشترين المؤهلين طلب فيديو يوضح خط الإنتاج وعملية الاختبار.',
      videoCta: 'اطلب فيديو المصنع',
    },
    info: {
      sold: (count) => `تم بيع ${count}`,
      noReviews: 'لا توجد مراجعات بعد',
      moqPrefix: 'الحد الأدنى للطلب:',
      pieces: 'قطعة',
      selectedLabel: 'المحدد:',
      customizationTitle: 'خيارات التخصيص',
      leadTimeLabel: 'مدة التسليم',
      quantityLabel: 'الكمية',
      rfqCta: 'اطلب عرض سعر',
      contactCta: 'اتصل بالمورّد',
      responseNote: 'الرد المعتاد خلال ساعتين (تجريبي)',
      verifiedBadge: 'مورّد موثّق (تجريبي)',
    },
    supplier: {
      badge: 'ملف المورّد',
      companyName: 'Meridian Demo Manufacturing Co., Ltd.',
      meta: 'الصين · 12 عامًا · مصنع وشركة تجارية (تجريبي)',
      metrics: [
        { value: '$200K–$500K', label: 'الإيرادات عبر الإنترنت' },
        { value: '≤2h', label: 'زمن الاستجابة' },
        { value: '98.6%', label: 'الشحن في الموعد' },
        { value: '4.8/5', label: 'تقييم المورّد' },
      ],
      vettingLabel: 'تدقيق المورّد',
      vettingLink: 'عرض ملف المصنع',
    },
    sections: {
      overviewTitle: 'نظرة عامة على المنتج',
      specsTitle: 'المواصفات',
      keyAttributesTitle: 'الخصائص الرئيسية',
      keywordsLabel: 'الكلمات المفتاحية',
      applicationsLabel: 'سيناريوهات الاستخدام',
      tradeTitle: 'التجارة والتسليم',
      tradeRows: [
        { label: 'التغليف', value: 'كرتون تصدير / منصة خشبية' },
        { label: 'شروط الشحن', value: 'EXW / FOB / CIF / DDP' },
        { label: 'الدفع', value: 'T/T و L/C و Trade Assurance (تجريبي)' },
      ],
      relatedTitle: 'منتجات ذات صلة',
      relatedCta: 'عرض التفاصيل',
    },
  },
}
