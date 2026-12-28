// Append the studio only to the published interaction lab. Preserve existing block IDs and translations.
import { getPayload } from 'payload'
import config from '../../src/payload.config.ts'
import { join } from 'node:path'
import { readFile } from 'node:fs/promises'
const dir = process.argv[2]
if (!dir) throw Error('Pass output directory from render.mjs')
const payload = await getPayload({ config })
try {
  const locales = ['en', 'zh', 'th', 'ar']
  const pages = await Promise.all(
    locales.map(async (locale) => {
      const {
        docs: [page],
      } = await payload.find({
        collection: 'pages',
        locale,
        depth: 0,
        draft: true,
        fallbackLocale: false,
        where: { slug: { equals: 'interaction-lab' } },
      })
      if (
        !page ||
        page._status !== 'published' ||
        page.template !== 'interactionLab' ||
        page.layout.some((b) => b.blockType === 'wheelStudio')
      )
        throw Error('Expected published interaction-lab without a studio')
      return page
    }),
  )
  const assets = {}
  for (const key of ['spin', 'assembly', 'titanium', 'copper', 'carbon', 'front', 'hub', 'orbit']) {
    const video = key === 'orbit',
      name = key + (video ? '.mp4' : '.webp')
    const data = await readFile(join(dir, name))
    assets[key] = (
      await payload.create({
        collection: 'media',
        data: { alt: 'Wheel studio · ' + key + ' · 3D demo' },
        file: {
          name: 'studio-' + name,
          mimetype: video ? 'video/mp4' : 'image/webp',
          size: data.length,
          data,
        },
      })
    ).id
  }
  let first
  for (const [i, locale] of locales.entries()) {
    const t = (...variants) => variants[i]
    const studio = {
      blockType: 'wheelStudio',
      heading: t('Wheel studio', '轮毂展示台', 'สตูดิโอล้อ', 'استوديو العجلات'),
      intro: t(
        'Interactive 3D renders. Colours and measurements are illustrative only.',
        '三维渲染示意，配色与尺寸仅供交互演示。',
        'ภาพจำลองสามมิติ สีและขนาดเป็นตัวอย่างเท่านั้น',
        'صور ثلاثية الأبعاد. الألوان والأبعاد للتوضيح فقط.',
      ),
      spin: { atlas: assets.spin, columns: 8, rows: 9 },
      assembly: { atlas: assets.assembly, columns: 6, rows: 4 },
      finishes: [
        {
          title: t('Titanium silver', '钛银', 'เงินไทเทเนียม', 'فضي تيتانيوم'),
          tone: '#B6BEC9',
          photo: assets.titanium,
        },
        {
          title: t('Satin bronze', '缎面古铜', 'บรอนซ์ซาติน', 'برونزي ساتان'),
          tone: '#AF7951',
          photo: assets.copper,
        },
        {
          title: t('Graphite', '石墨灰', 'เทากราไฟต์', 'رمادي غرافيتي'),
          tone: '#454B54',
          photo: assets.carbon,
        },
      ],
      gallery: [
        { title: t('Front', '正视图', 'ด้านหน้า', 'الواجهة'), asset: assets.front },
        {
          title: t('Centre detail', '中心盖特写', 'รายละเอียดฝาดุม', 'تفاصيل الغطاء'),
          asset: assets.hub,
        },
        {
          title: t('Turntable video', '旋转视频', 'วิดีโอหมุน', 'فيديو الدوران'),
          asset: assets.orbit,
        },
      ],
      drawing: assets.front,
      lines: [
        {
          title: t('Rim diameter', '轮辋直径', 'เส้นผ่านศูนย์กลาง', 'قطر الجنط') + ' · 19″',
          x1: 19.9,
          y1: 49,
          x2: 80.1,
          y2: 49,
        },
        { title: 'PCD · 5 × 114.3 mm', x1: 50, y1: 40.05, x2: 50, y2: 57.95 },
        {
          title: t('Centre cap', '中心盖直径', 'ฝาดุม', 'قطر الغطاء') + ' · 64 mm',
          x1: 46.02,
          y1: 49,
          x2: 53.98,
          y2: 49,
        },
      ],
      scenes: [
        {
          title: t('Front profile', '正面轮廓', 'รูปทรงด้านหน้า', 'الشكل الأمامي'),
          frame: 0,
          x: 50,
          y: 50,
          zoom: 1,
        },
        {
          title: t('Split spokes', '分叉轮辐', 'ก้านคู่', 'الأذرع المزدوجة'),
          frame: 9,
          x: 67,
          y: 35,
          zoom: 1.75,
        },
        {
          title: t('Rim and barrel', '轮缘与轮辋', 'ขอบล้อและกระบอก', 'حافة الجنط'),
          frame: 23,
          x: 53,
          y: 28,
          zoom: 1.65,
        },
        {
          title: t('Rear profile', '背面结构', 'โครงสร้างด้านหลัง', 'الهيكل الخلفي'),
          frame: 50,
          x: 50,
          y: 50,
          zoom: 1,
        },
      ],
    }
    if (first) {
      studio.id = first.id
      for (const key of ['finishes', 'gallery', 'lines', 'scenes'])
        studio[key].forEach((item, j) => (item.id = first[key][j].id))
    }
    const page = pages[i]
    const result = await payload.update({
      collection: 'pages',
      id: page.id,
      locale,
      depth: 0,
      context: { disableRevalidate: true },
      data: { layout: [studio, ...page.layout], _status: 'published' },
    })
    first = result.layout[0]
    console.log(
      locale,
      result.id,
      result.layout.map((b) => b.heading),
    )
  }
} finally {
  await payload.destroy()
}
