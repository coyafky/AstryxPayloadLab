// Run after the interaction lab and wheel studio seeds, with the synced local SQLite schema.
import { getPayload } from 'payload'
import config from '../src/payload.config.ts'
const payload = await getPayload({ config })
const slug = 'reading-lab'
try {
  if ((await payload.count({ collection: 'pages', where: { slug: { equals: slug } } })).totalDocs)
    throw Error('reading-lab already exists')
  let page
  for (const [index, locale] of ['en', 'zh', 'th', 'ar'].entries()) {
    const t = (...v) => v[index]
    const {
      docs: [source],
    } = await payload.find({
      collection: 'pages',
      locale,
      depth: 0,
      where: { slug: { equals: 'interaction-lab' } },
    })
    const studio = source?.layout.find((b) => b.blockType === 'wheelStudio')
    const process = source?.layout.find((b) => b.blockType === 'manufacturingProcess')
    if (!studio || !process) throw Error('Seed the interaction lab and wheel studio first')
    const [silver, bronze, graphite] = studio.finishes.map((f) => f.photo)
    const front = studio.drawing,
      hub = studio.gallery[1].asset,
      blank = process.items[0].file
    const e = (image, title, detail, destination) => ({ image, title, detail, destination })
    const story = (mode, heading, entries, intro) => ({
      blockType: 'interactiveStory',
      mode,
      heading,
      entries: entries.map((entry) => ({ ...entry })),
      intro,
    })
    const anatomy = [
      e(
        silver,
        t('Wheel profile', '整体轮廓', 'รูปทรงล้อ', 'شكل العجلة'),
        t(
          'Check the spoke shape and rim edge from an angle.',
          '从斜侧面核对轮辐弧度和外缘造型。',
          'ดูความโค้งของก้านและขอบจากมุมเฉียง',
          'راجع انحناء الأذرع والحافة من زاوية مائلة.',
        ),
      ),
      e(
        hub,
        t('Centre cap', '中心盖', 'ฝาดุม', 'غطاء المركز'),
        t(
          'Confirm the artwork and fixing method.',
          '确认标识图稿与固定方式。',
          'ตรวจโลโก้และวิธียึด',
          'راجع الشعار وطريقة التثبيت.',
        ),
      ),
      e(
        front,
        t('Bolt pattern', '孔位布局', 'ตำแหน่งรูน็อต', 'نمط الثقوب'),
        t(
          'Read the hole count and PCD together.',
          '孔数与节圆直径要一起核对。',
          'ตรวจจำนวนรูพร้อมค่า PCD',
          'تحقق من عدد الثقوب وقطر دائرة المسامير معاً.',
        ),
      ),
      e(
        bronze,
        t('Finish sample', '表面色样', 'ตัวอย่างสี', 'عينة الطلاء'),
        t(
          'Compare the physical sample under consistent light.',
          '在同一光源下比对实物色板，记录签样编号。',
          'เทียบสีจริงในแสงเดียวกันและจดรหัสตัวอย่าง',
          'قارن العينات تحت إضاءة واحدة وسجل رمز العينة.',
        ),
      ),
    ]
    const finishes = studio.finishes.map((f, i) =>
      e(
        f.photo,
        f.title,
        [
          t(
            'Look for consistent reflections along the spoke edges.',
            '沿轮辐边缘观察高光是否连贯。',
            'ดูความสม่ำเสมอของเงาตามขอบก้าน',
            'راقب اتساق الانعكاس على حواف الأذرع.',
          ),
          t(
            'Check the colour in recessed areas as well as on the face.',
            '同时核对正面和凹槽内的颜色。',
            'ตรวจสีด้านหน้าและในร่อง',
            'قارن اللون على الوجه وداخل التجاويف.',
          ),
          t(
            'Agree on a gloss reference before approving the sample.',
            '签样前先明确光泽度参照。',
            'ตกลงระดับความเงาก่อนรับรองตัวอย่าง',
            'اتفق على مرجع اللمعان قبل اعتماد العينة.',
          ),
        ][i],
      ),
    )
    const handoff = [
      e(
        front,
        t('Specification review', '核对规格', 'ตรวจสเปก', 'مراجعة المواصفات'),
        t(
          'Send the model, diameter, width, PCD, offset and quantity on one line per SKU.',
          '每个 SKU 单列一行，写明型号、直径、宽度、孔距、偏距与数量。',
          'แยกรุ่น ขนาด ความกว้าง PCD ออฟเซ็ต และจำนวนต่อ SKU',
          'اكتب الطراز والقطر والعرض وقطر دائرة المسامير والإزاحة والكمية لكل صنف.',
        ),
      ),
      e(
        bronze,
        t('Sample approval', '样品确认', 'ยืนยันตัวอย่าง', 'اعتماد العينة'),
        t(
          'Record the sample code, finish and any requested changes before the next round.',
          '保留样品编号与表面工艺记录，逐项注明下一轮需要修改的地方。',
          'บันทึกรหัสตัวอย่าง ผิวงาน และจุดแก้ไข',
          'سجل رقم العينة والتشطيب والتعديلات المطلوبة.',
        ),
      ),
      e(
        hub,
        t('Packing checklist', '包装交接', 'ตรวจบรรจุภัณฑ์', 'قائمة التعبئة'),
        t(
          'Confirm cap protection, carton marks and accessory quantities for each model.',
          '按型号核对中心盖防护、外箱唛头与随箱配件数量。',
          'ตรวจการป้องกันฝาดุม เครื่องหมายกล่อง และจำนวนอุปกรณ์',
          'راجع حماية الغطاء وعلامات الصناديق وعدد الملحقات لكل طراز.',
        ),
      ),
    ]
    const title = t('A wheel buyer’s guide', '轮毂采购阅读指南', 'คู่มือจัดซื้อล้อ', 'دليل شراء العجلات')
    const intro = t(
      'Illustrations only. Confirm specifications against an approved drawing and physical sample.',
      '本页为交互演示，配图均为示意图。采购时请以确认图纸和实物签样为准。',
      'ภาพจำลองเพื่อสาธิต โปรดยืนยันด้วยแบบและตัวอย่างจริง',
      'الصور توضيحية. راجع الرسم المعتمد والعينة الفعلية عند الشراء.',
    )
    const layout = [
      story('bento', t('Anatomy', '结构速览', 'โครงสร้าง', 'البنية'), anatomy, intro),
      {
        blockType: 'manufacturingProcess',
        heading: process.heading,
        intro: process.intro,
        items: process.items.map(({ title, detail, file }) => ({ title, detail, file })),
      },
      story('timeline', t('Inspection stages', '阶段检验', 'ขั้นตอนตรวจสอบ', 'مراحل الفحص'), [
        e(
          blank,
          t('Incoming material', '来料核对', 'ตรวจวัสดุ', 'المواد الواردة'),
          t(
            'Match the batch number to the material record.',
            '把毛坯批次号与材料记录对应起来。',
            'เทียบเลขล็อตกับบันทึกวัสดุ',
            'طابق رقم الدفعة مع سجل المواد.',
          ),
        ),
        e(
          hub,
          t('Machining check', '加工复核', 'ตรวจงานกลึง', 'فحص التشغيل'),
          t(
            'Compare mounting dimensions to the current drawing revision.',
            '按最新确认的图纸版本复核安装面与孔位。',
            'ตรวจหน้าสัมผัสและตำแหน่งรูตามแบบล่าสุด',
            'راجع سطح التركيب ومواضع الثقوب حسب آخر إصدار للرسم.',
          ),
        ),
        e(graphite, t('Finish check', '涂装复核', 'ตรวจผิวเคลือบ', 'فحص الطلاء'), finishes[2].detail),
      ]),
      story('tabs', t('Forming methods', '成形工艺', 'วิธีขึ้นรูป', 'طرق التشكيل'), [
        e(
          blank,
          t('Forging', '锻造', 'การตีขึ้นรูป', 'الطرق'),
          t(
            'Ask for the blank specification and the machining drawing for the same part.',
            '向供应方索取同一零件的毛坯规格和加工图，确认两份资料的版本。',
            'ขอสเปกชิ้นงานและแบบกลึงของชิ้นส่วนเดียวกัน',
            'اطلب مواصفات القطعة الخام ورسم التشغيل للجزء نفسه.',
          ),
        ),
        e(
          silver,
          t('Flow forming', '旋压', 'โฟลว์ฟอร์มมิง', 'التشكيل بالدوران'),
          t(
            'Ask which part is flow formed and request the rim section drawing.',
            '确认旋压覆盖的具体部位，索取轮辋截面图。',
            'สอบถามส่วนที่ขึ้นรูปและขอแบบหน้าตัดขอบล้อ',
            'حدد الجزء المشكّل بالدوران واطلب رسم المقطع.',
          ),
        ),
        e(
          front,
          t('Casting', '铸造', 'การหล่อ', 'الصب'),
          t(
            'Check the alloy designation and the inspection records for the sample lot.',
            '核对合金牌号和对应样品批次的检验记录。',
            'ตรวจเกรดโลหะและบันทึกตรวจล็อตตัวอย่าง',
            'راجع نوع السبيكة وسجلات فحص دفعة العينة.',
          ),
        ),
      ]),
      story('rail', t('Viewing angles', '看样角度', 'มุมมอง', 'زوايا المعاينة'), [
        anatomy[2],
        anatomy[0],
        anatomy[1],
        ...finishes,
      ]),
      story('accordion', t('Finishes', '表面配色', 'สีผิวงาน', 'التشطيبات'), finishes),
      {
        blockType: 'readingMetrics',
        heading: t('Studio in numbers', '演示素材统计', 'ข้อมูลสตูดิโอ', 'أرقام الاستوديو'),
        source: t(
          'Source: wheel studio sequence grids and colour entries. These counts describe demo assets only.',
          '来源为轮毂展示台的序列拼图行列数与配色条目，仅统计演示素材。',
          'ที่มา จำนวนเฟรมและสีของสื่อสาธิตในสตูดิโอ',
          'المصدر هو إطارات الاستوديو وألوانه، والأرقام تخص مواد العرض فقط.',
        ),
        metrics: [
          {
            title: t('Rotation frames', '旋转帧数', 'เฟรมหมุน', 'إطارات الدوران'),
            value: studio.spin.columns * studio.spin.rows,
          },
          {
            title: t('Assembly frames', '拆解帧数', 'เฟรมแยกชิ้นส่วน', 'إطارات التفكيك'),
            value: studio.assembly.columns * studio.assembly.rows,
          },
          { title: t('Finishes', '配色数量', 'จำนวนสี', 'الألوان'), value: studio.finishes.length },
        ],
      },
      story('stack', t('Procurement', '采购交接', 'การจัดซื้อ', 'التوريد'), handoff),
      story('disclosure', t('Technical notes', '技术说明', 'ข้อมูลทางเทคนิค', 'ملاحظات فنية'), [
        e(
          null,
          t('How do I read PCD?', '怎么看 PCD？', 'อ่านค่า PCD อย่างไร', 'كيف أقرأ PCD؟'),
          t(
            '5 × 114.3 describes five holes on a pitch circle of 114.3 mm. Check the rest of the drawing separately.',
            '5 × 114.3 表示五个安装孔分布在直径 114.3 毫米的节圆上。其余安装尺寸仍需单独核对。',
            '5 × 114.3 คือรูห้ารูบนวงกลมเส้นผ่านศูนย์กลาง 114.3 มม. ตรวจขนาดอื่นแยกกัน',
            'يشير 5 × 114.3 إلى خمسة ثقوب على دائرة قطرها 114.3 مم. راجع بقية الأبعاد بشكل منفصل.',
          ),
        ),
        e(
          null,
          t('What does ET describe?', 'ET 表示什么？', 'ET คืออะไร', 'ماذا تعني ET؟'),
          t(
            'The offset is the signed distance between the wheel centre plane and the mounting face, in millimetres.',
            '偏距是轮辋中心平面与安装面之间的有向距离，通常用毫米表示。标注时保留正负号。',
            'ระยะออฟเซ็ตจากแนวกึ่งกลางล้อถึงหน้าสัมผัสเป็นมิลลิเมตร ต้องระบุเครื่องหมายด้วย',
            'الإزاحة هي المسافة الموقعة بين المستوى الأوسط وسطح التثبيت بالملليمتر.',
          ),
        ),
        e(
          null,
          t(
            'Can I approve colour on screen?',
            '屏幕能否代替实物签色？',
            'ยืนยันสีผ่านหน้าจอได้ไหม',
            'هل أعتمد اللون على الشاشة؟',
          ),
          anatomy[3].detail,
        ),
      ]),
      story('navigation', t('Next steps', '按场景继续', 'ขั้นตอนต่อไป', 'الخطوة التالية'), [
        e(
          silver,
          t('Forged wheels', '选购锻造轮毂', 'ล้อฟอร์จ', 'عجلات مطروقة'),
          t('Browse specifications', '查看规格组合', 'ดูสเปก', 'راجع المواصفات'),
          '/products?category=forged-wheels',
        ),
        e(
          graphite,
          t('Flow formed wheels', '选购旋压轮毂', 'ล้อโฟลว์ฟอร์ม', 'عجلات مشكّلة بالدوران'),
          t('Filter the catalogue', '按条件筛选', 'กรองสินค้า', 'تصفية المنتجات'),
          '/products?category=flow-formed-wheels',
        ),
        e(
          hub,
          t('Wheel studio', '查看轮毂细节', 'สตูดิโอล้อ', 'استوديو العجلات'),
          t('Rotate and inspect', '旋转与拆解演示', 'หมุนและแยกชิ้นส่วน', 'الدوران والتفكيك'),
          '/interaction-lab',
        ),
      ]),
    ]
    if (page)
      layout.forEach((block, i) => {
        const last = page.layout[i]
        block.id = last.id
        for (const key of ['entries', 'metrics', 'items'])
          block[key]?.forEach((item, j) => (item.id = last[key][j].id))
      })
    const data = {
      slug,
      title,
      layout,
      template: 'readingLab',
      hero: { type: 'lowImpact' },
      meta: { title, description: intro },
      _status: 'published',
    }
    const opts = {
      collection: 'pages',
      locale,
      depth: 0,
      data,
      context: { disableRevalidate: true },
    }
    page = page ? await payload.update({ ...opts, id: page.id }) : await payload.create(opts)
    console.log(locale, page.id, page.layout.length)
  }
} finally {
  await payload.destroy()
}
