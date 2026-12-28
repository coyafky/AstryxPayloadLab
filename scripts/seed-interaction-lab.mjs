// Run once on a local lab after Payload has synced the new fields. No existing Page is overwritten.
import sharp from 'sharp'
import { getPayload } from 'payload'
import config from '../src/payload.config.ts'

const payload = await getPayload({ config })
const slug = 'interaction-lab'
if ((await payload.count({ collection: 'pages', where: { slug: { equals: slug } } })).totalDocs)
  throw Error('interaction-lab already exists')
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
async function wheel(mode) {
  const name = 'lab-wheel-' + mode + '.webp'
  const existing = (
    await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1 })
  ).docs[0]
  if (existing) return existing.id
  const warm = mode === 'bronze'
  const metal = warm
    ? ['#51331f', '#ffdeb0', '#935e32', '#cf9860', '#49301e']
    : ['#262c34', '#f1f5f8', '#646c78', '#b7c0cb', '#272b32']
  const gradient = (id, colors) =>
    '<linearGradient id="' +
    id +
    '" x2="0.75" y2="1">' +
    colors
      .map((c, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + c + '"/>')
      .join('') +
    '</linearGradient>'
  const ring = (r, w, color) =>
    '<circle r="' + r + '" stroke="' + color + '" stroke-width="' + w + '" fill="none"/>'
  const spoke =
    '<path d="M-23 -70 L-54 -288 Q-55 -309 -73 -322 L-34 -327 L-4 -145 L4 -145 L34 -327 L73 -322 Q55 -309 54 -288 L23 -70 Z" fill="url(#metal)" stroke="url(#edge)" stroke-width="4"/><path d="M-14 -83 L-45 -301 L-26 -241 L-4 -105 L4 -105 L26 -241 L45 -301 L14 -83Z" fill="#141618" opacity=".52"/>'
  const raw = mode === 'blank'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1080" viewBox="0 0 1080 810">
 <defs>${gradient('metal', metal)}${gradient('edge', [metal[1], metal[4], metal[2], metal[1]])}
 ${gradient('bg', ['#e8e9e8', '#f5f5f2', '#d9dcd9'])}
 <radialGradient id="inside"><stop stop-color="#43474e"/><stop offset=".84" stop-color="#121419"/><stop offset="1" stop-color="#030407"/></radialGradient>
 <filter id="blur"><feGaussianBlur stdDeviation="18"/></filter></defs>
 <path fill="url(#bg)" d="M0 0H1080V810H0Z"/>
 <g transform="translate(540 392)">
 <ellipse cy="351" rx="253" ry="22" fill="#10151c" opacity=".35" filter="url(#blur)"/>
 <circle cy="12" r="355" fill="#131619"/><circle r="355" fill="url(#metal)"/>
 <circle r="332" fill="${raw ? 'url(#metal)' : 'url(#inside)'}"/>
 ${ring(352, 4, 'url(#edge)')}${ring(342, 9, 'url(#edge)')}${ring(327, 6, 'url(#metal)')}
 ${raw ? repeat(65, (i) => ring(64 + i * 4, 1, '#ffffff36')) : repeat(10, (i) => '<g transform="rotate(' + i * 36 + ')">' + spoke + '</g>')}
 <circle r="99" fill="url(#metal)"/>${ring(97, 4, 'url(#edge)')}
 ${repeat(5, (i) => '<g transform="rotate(' + (i * 72 + 18) + ')"><circle cy="-72" r="16" fill="#121519" stroke="url(#edge)" stroke-width="6"/><circle cy="-72" r="9" fill="#040506"/></g>')}
 <circle r="47" fill="#171a20" stroke="url(#edge)" stroke-width="7"/><circle r="37" fill="#07090c"/>
 </g></svg>`
  const data = await sharp(Buffer.from(svg)).webp({ quality: 94 }).toBuffer()
  return (
    await payload.create({
      collection: 'media',
      data: { alt: 'Wheel illustration · ' + mode },
      file: { name, data, mimetype: 'image/webp', size: data.length },
    })
  ).id
}
const blank = await wheel('blank'),
  silver = await wheel('silver'),
  bronze = await wheel('bronze')
let page
for (const [i, locale] of ['en', 'zh', 'th', 'ar'].entries()) {
  const t = (...v) => v[i]
  const title = t('Wheel interaction lab', '轮毂交互实验室', 'ห้องทดลองล้อ', 'مختبر العجلات')
  const point = (x, y, title, detail) => ({ x, y, title, detail })
  const layout = [
    {
      blockType: 'imageHotspots',
      heading: t('Wheel anatomy', '轮毂结构', 'ส่วนประกอบล้อ', 'أجزاء العجلة'),
      intro: t(
        'Explore the numbered markers. Images are illustrations.',
        '点击图中编号查看选型要点。图片为工艺示意图。',
        'แตะหมายเลขบนภาพจำลองเพื่อดูรายละเอียด',
        'اختر رقماً على الرسم التوضيحي لمعرفة التفاصيل.',
      ),
      image: silver,
      points: [
        point(
          50,
          48,
          t('Centre bore', '中心孔', 'รูดุม', 'فتحة المركز'),
          t(
            'Confirm the centre bore against the hub drawing.',
            '对照轮毂与车轴图纸核对中心孔直径，单位为毫米。',
            'ตรวจสอบขนาดรูดุมกับแบบ',
            'راجع قطر الفتحة بالمليمتر مع رسم المحور.',
          ),
        ),
        point(
          65,
          27,
          t('Spokes', '轮辐与表面', 'ก้านล้อ', 'الأذرع والتشطيب'),
          t(
            'Use a finish sample to confirm colour and gloss.',
            '轮辐迎光面的色泽会随光线变化。批量采购前用实物色板确认颜色和光泽。',
            'ยืนยันสีและความเงาด้วยตัวอย่าง',
            'تحقق من اللون واللمعان باستخدام عينة حقيقية.',
          ),
        ),
        point(
          23,
          71,
          t('Rim', '轮缘', 'ขอบล้อ', 'حافة العجلة'),
          t(
            'Ask how the rim is protected during shipping.',
            '确认轮缘在包装时是否有独立护圈，降低运输中的磕碰风险。',
            'สอบถามวิธีป้องกันขอบล้อระหว่างขนส่ง',
            'استفسر عن حماية الحافة أثناء الشحن.',
          ),
        ),
      ],
    },
    {
      blockType: 'imageComparison',
      heading: t('Compare finishes', '表面工艺对比', 'เปรียบเทียบสี', 'مقارنة التشطيبات'),
      intro: t(
        'Drag the divider or use the arrow keys.',
        '拖动分隔线，或使用键盘方向键比较同款轮毂。',
        'ลากเส้นหรือใช้ปุ่มลูกศร',
        'اسحب الفاصل أو استخدم مفاتيح الأسهم.',
      ),
      before: silver,
      after: bronze,
      beforeLabel: t('Silver', '银灰', 'สีเงิน', 'فضي'),
      afterLabel: t('Bronze', '古铜', 'บรอนซ์', 'برونزي'),
      split: 48,
    },
    {
      blockType: 'manufacturingProcess',
      heading: t('Manufacturing process', '生产工序', 'ขั้นตอนการผลิต', 'مراحل التصنيع'),
      intro: t(
        'Scroll to follow the process.',
        '向下滚动，查看从毛坯到表面处理的变化。',
        'เลื่อนดูขั้นตอน',
        'مرّر لمشاهدة المراحل.',
      ),
      items: [
        {
          file: blank,
          title: t('Blank', '毛坯准备', 'เตรียมชิ้นงาน', 'تحضير الخام'),
          detail: t(
            'Review material records and machining allowances.',
            '先核对材料批次与毛坯尺寸，确认后续切削所需的加工余量。',
            'ตรวจสอบวัสดุและขนาด',
            'راجع سجل المواد وأبعاد القطعة قبل التشغيل.',
          ),
        },
        {
          file: silver,
          title: t('Machining', '轮辐加工', 'ขึ้นรูปก้านล้อ', 'تشكيل الأذرع'),
          detail: t(
            'Machine the spokes, then check the mounting dimensions.',
            '按图纸加工轮辐轮廓，核对安装面、孔距和中心孔等关键尺寸。',
            'ตรวจขนาดรูดุมและระยะรูน็อต',
            'افحص سطح التثبيت والمسافات بين الثقوب.',
          ),
        },
        {
          file: bronze,
          title: t('Finishing', '表面处理', 'เคลือบผิว', 'التشطيب'),
          detail: t(
            'Compare the finished wheel with the approved sample before packing.',
            '在统一光源下对照签样检查涂层、色差及边缘覆盖，再安排包装。',
            'เทียบสีกับตัวอย่างก่อนบรรจุ',
            'قارن الطلاء بالعينة المعتمدة قبل التغليف.',
          ),
        },
      ],
    },
  ]
  if (page)
    layout.forEach((b, j) => {
      const old = page.layout[j]
      b.id = old.id
      for (const key of ['points', 'items'])
        b[key]?.forEach((item, k) => {
          item.id = old[key][k].id
        })
    })
  const data = {
    slug,
    title,
    layout,
    template: 'interactionLab',
    hero: { type: 'lowImpact' },
    meta: { title, description: layout[0].intro },
    _status: 'published',
  }
  const opts = { collection: 'pages', data, locale, depth: 0, context: { disableRevalidate: true } }
  page = page ? await payload.update({ ...opts, id: page.id }) : await payload.create(opts)
  console.log(locale, page.id, page.layout.length)
}
await payload.destroy()
