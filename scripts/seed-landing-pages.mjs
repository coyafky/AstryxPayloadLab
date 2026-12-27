// Local lab only. Run with PAYLOAD_EMAIL and PAYLOAD_PASSWORD set while Next is running.
const base = 'http://127.0.0.1:3000/api/'
let token
async function api(path, method = 'GET', data) {
  const response = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'JWT ' + token } : {}),
    },
    body: JSON.stringify(data),
  })
  const result = await response.json()
  if (!response.ok) throw Error(path + ' ' + JSON.stringify(result.errors))
  return result
}

function rich(title, body, tag = 'h2') {
  const node = (type, text) => ({
    type,
    version: 1,
    direction: null,
    format: '',
    indent: 0,
    ...(type === 'heading' ? { tag } : { textFormat: 0, textStyle: '' }),
    children: [{ type: 'text', text, detail: 0, format: 0, mode: 'normal', style: '', version: 1 }],
  })
  return {
    root: {
      type: 'root',
      version: 1,
      direction: null,
      format: '',
      indent: 0,
      children: [node('heading', title), node('paragraph', body)],
    },
  }
}

const content = (...sections) => ({
  blockType: 'content',
  blockName: sections.map(([title]) => title).join(' / '),
  columns: sections.map(([title, body]) => ({
    size: sections.length === 1 ? 'full' : 'half',
    richText: rich(title, body),
  })),
})
const cta = (title, body, label) => ({
  blockType: 'cta',
  blockName: title,
  richText: rich(title, body),
  links: [{ link: { type: 'custom', appearance: 'default', label, url: '/zh/rfq' } }],
})

const pages = [
  {
    slug: 'wheel-manufacturing',
    template: 'wheelManufacturing',
    image: 4,
    en: [
      'Wheel manufacturing and fitment checks',
      'Review wheel drawings, mounting dimensions, machining and sample inspection before ordering.',
    ],
    zh: [
      '轮毂制造工艺与样件检验',
      '从轮毂图纸到样件验收，了解孔距、中心孔、偏距及制动间隙的核对方法，准备定制询价资料。',
    ],
    hero: [
      '一只轮毂，从图纸到样件',
      '同样是 19 英寸轮毂，为什么装上车却可能碰到卡钳？直径只是起点，安装面和轮辐背面的空间同样重要。',
    ],
    layout: [
      content(
        ['图纸确认', '标出轮辋宽度、孔距、中心孔和偏距。若更换了制动套件，请一并提供卡钳轮廓图。'],
        [
          '样件检验',
          '按确认版图纸复测安装尺寸和端面跳动，再用实车或检具检查轮辐与卡钳之间的间隙。',
        ],
      ),
      { blockType: 'mediaBlock', blockName: '金属表面示意图', media: 4 },
      cta('准备试制一款轮毂？', '在询价单中写明车型、目标尺寸和首批数量。', '提交轮毂需求'),
    ],
  },
  {
    slug: 'tires',
    template: 'tireProducts',
    image: 1,
    en: [
      'Tire sizes and selection guide',
      'Read a tire sidewall and compare load, speed and use requirements for a fleet order.',
    ],
    zh: [
      '轮胎规格与采购选型指南',
      '以 225/45 R18 为例，读懂胎宽、扁平比与轮辋直径，并整理车队采购所需的载重、速度和使用场景。',
    ],
    hero: [
      '读懂胎侧的 225/45 R18',
      '225 表示名义断面宽度为 225 毫米，45 表示断面高度约为宽度的 45%，R 表示子午线结构，18 表示配套轮辋直径为 18 英寸。',
    ],
    layout: [
      content(
        [
          '乘用车配套',
          '先核对车辆铭牌上的推荐尺寸，再确认负荷指数和速度级别。前后轮规格不同时，请分别列出数量。',
        ],
        ['车队批量采购', '按公路、城市配送和混合路况拆分需求，记录常用载荷、单月里程及更换周期。'],
      ),
      cta(
        '整理一份轮胎采购清单',
        '按规格列出数量、目的港和期望到货日期，便于逐项询价。',
        '询问轮胎报价',
      ),
    ],
  },
  {
    slug: 'tire-manufacturing',
    template: 'tireManufacturing',
    image: 2,
    en: [
      'Tire production and batch traceability',
      'Follow mixing, tire building and curing, then match inspection records to a production batch.',
    ],
    zh: [
      '轮胎制造流程与批次追溯',
      '了解混炼、成型、硫化和出厂检查各阶段的记录，学习如何通过批次编号核对轮胎样品和检验报告。',
    ],
    hero: [
      '轮胎制造，如何追溯一个批次？',
      '收到样胎和检验报告时，先核对规格、生产批次和样品编号。三个标识能帮助采购方把实物与记录对应起来。',
    ],
    layout: [
      content([
        '从混炼到硫化',
        '橡胶与配合剂混炼后，制成胎面、胎侧等部件。各部件组装成胎坯，再在模具中加热加压，形成花纹与最终外形。',
      ]),
      content([
        '抽检记录看什么',
        '对照批次清单，检查抽样数量、检验项目、判定条件和日期。发现异常时，记录对应样品编号和缺陷位置。',
      ]),
      {
        blockType: 'archive',
        blockName: '文章归档示例',
        populateBy: 'collection',
        relationTo: 'posts',
        limit: 2,
        introContent: rich('站内文章', '以下为实验站现有的示例文章，按发布时间自动列出。'),
      },
    ],
  },
  {
    slug: 'custom-aluminum-products',
    template: 'customAluminum',
    image: 3,
    en: [
      'Custom aluminum parts and CNC sampling',
      'Prepare drawings, tolerances, finish requirements and sample quantities for a custom aluminum part.',
    ],
    zh: [
      '铝制品定制与 CNC 打样',
      '整理铝制零件的材料牌号、图纸版本、关键公差、表面处理与样件数量，提交加工需求。',
    ],
    hero: [
      '定制铝制品，先确认图纸上的关键尺寸',
      '以一块带定位孔的铝合金支架为例。决定装配效果的，往往是孔与基准面之间的距离。',
    ],
    layout: [
      content(
        ['材料与图纸', '注明合金牌号、材料状态和图纸版本。请在二维图上标出基准、关键孔位及公差。'],
        [
          '表面与验收',
          '标明阳极氧化颜色、外观面和需要遮蔽的螺纹孔，并说明尺寸按处理前还是处理后验收。',
        ],
      ),
      {
        blockType: 'formBlock',
        blockName: '打样联系表',
        enableIntro: true,
        form: 1,
        introContent: rich('留下打样需求', '请在留言中写明零件用途、样件数量和期望交期。'),
      },
    ],
  },
]

token = (
  await api('users/login', 'POST', {
    email: process.env.PAYLOAD_EMAIL,
    password: process.env.PAYLOAD_PASSWORD,
  })
).token
for (const page of pages) {
  const {
    docs: [doc],
  } = await api('pages?draft=true&depth=0&locale=zh&where[slug][equals]=' + page.slug)
  if (
    !doc ||
    doc._status !== 'draft' ||
    doc.layout?.length ||
    doc.hero?.richText ||
    doc.meta?.title
  ) {
    console.log('Skipping missing or edited page', page.slug)
    continue
  }
  const meta = ([title, description]) => ({ title, description, image: page.image })
  const url = 'pages/' + doc.id
  await api(url + '?locale=en&draft=true', 'PATCH', {
    hero: {
      type: page.slug === 'tires' ? 'mediumImpact' : 'lowImpact',
      richText: rich(...page.hero, 'h1'),
      media: page.image,
    },
    template: page.template,
    layout: page.layout,
    meta: meta(page.en),
    _status: 'draft',
  })
  const saved = await api(url + '?locale=zh', 'PATCH', {
    meta: meta(page.zh),
    _status: 'published',
  })
  console.log(
    saved.doc.slug,
    saved.doc._status,
    saved.doc.layout.map((b) => b.blockType),
  )
}
