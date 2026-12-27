const labEmail = process.env.PAYLOAD_EMAIL
if (!labEmail) throw new Error('Set PAYLOAD_EMAIL locally')
const labPassword = process.env.PAYLOAD_PASSWORD
if (!labPassword) throw new Error('Set PAYLOAD_PASSWORD locally')
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'

const baseURL = process.env.BASE_URL || 'http://localhost:3000'
const evidenceDir = path.resolve('docs/evidence')
await fs.mkdir(evidenceDir, { recursive: true })

const report = { baseURL, checkedAt: new Date().toISOString(), flows: {} }
let failed = false

const browser = await chromium.launch({ channel: 'chrome', headless: true })

function record(name, payload) {
  const checks = payload.checks ?? {}
  const pass = Object.values(checks).every(Boolean)
  if (!pass) {
    failed = true
    console.log(`FAIL ${name}`)
    for (const [key, value] of Object.entries(checks)) {
      if (!value) console.log(`  check failed: ${key}`)
    }
  } else {
    console.log(`PASS ${name}`)
  }
  report.flows[name] = { ...payload, checks, pass }
}

async function getJson(url) {
  const res = await fetch(url)
  const data = await res.json().catch(() => null)
  return { status: res.status, data }
}

function readMetaFromHtml(html) {
  const pick = (re) => {
    const match = html.match(re)
    return match?.[1]?.trim() ?? null
  }
  return {
    title: pick(/<title>([^<]*)<\/title>/),
    description: pick(/<meta name="description" content="([^"]*)"/),
    ogTitle: pick(/<meta property="og:title" content="([^"]*)"/),
    ogDescription: pick(/<meta property="og:description" content="([^"]*)"/),
  }
}

async function fetchMeta(pathname) {
  const res = await fetch(`${baseURL}${pathname}`)
  const html = await res.text()
  return { status: res.status, ...readMetaFromHtml(html) }
}

// ---------------------------------------------------------------------------
// 1. API: page-meta collection records + localization
// ---------------------------------------------------------------------------
{
  const zh = await getJson(`${baseURL}/api/page-meta?limit=50&depth=0&locale=zh`)
  const en = await getJson(`${baseURL}/api/page-meta?limit=50&depth=0&locale=en`)
  const ar = await getJson(`${baseURL}/api/page-meta?limit=50&depth=0&locale=ar`)
  const th = await getJson(`${baseURL}/api/page-meta?limit=50&depth=0&locale=th`)

  const routes = (zh.data?.docs ?? []).map((doc) => doc.route)
  const byRoute = (payload, route) => payload.data?.docs?.find((doc) => doc.route === route)
  const productsZh = byRoute(zh, 'products')
  const productsEn = byRoute(en, 'products')
  const productsAr = byRoute(ar, 'products')
  const productsTh = byRoute(th, 'products')
  const compareZh = byRoute(zh, 'compare')
  const searchZh = byRoute(zh, 'search')
  const productId = productsZh?.id

  // Native Pages `home` document: meta lives in the official plugin-seo fields (localized).
  const pagesOf = async (locale) => {
    const payload = await getJson(
      `${baseURL}/api/pages?where[slug][equals]=home&limit=1&depth=0&locale=${locale}`,
    )
    return payload.data?.docs?.[0] ?? null
  }
  const homePages = {
    en: await pagesOf('en'),
    zh: await pagesOf('zh'),
    th: await pagesOf('th'),
    ar: await pagesOf('ar'),
  }

  const checks = {
    collectionSeeded:
      zh.status === 200 &&
      (zh.data?.totalDocs ?? 0) >= 8 &&
      ['home-lab', 'products', 'compare', 'search', 'rfq', 'legal', 'nav-lab', 'astryx-lab'].every((route) =>
        routes.includes(route),
      ) &&
      !routes.includes('home'),
    zhMeta:
      Boolean(productsZh?.meta?.title?.includes('产品中心')) &&
      Boolean(productsZh?.meta?.description?.includes('Payload')),
    enMeta: Boolean(productsEn?.meta?.title === 'Products') && Boolean(productsEn?.meta?.description?.includes('Filter by category')),
    thMeta: Boolean(productsTh?.meta?.title?.includes('สินค้า')) && Boolean(productsTh?.meta?.description?.includes('กรอง')),
    arMeta: Boolean(productsAr?.meta?.title?.includes('المنتجات')) && Boolean(productsAr?.meta?.description?.includes('صفِّ')),
    metaLocalizedPerDoc:
      new Set([
        productsZh?.meta?.title,
        productsEn?.meta?.title,
        productsTh?.meta?.title,
        productsAr?.meta?.title,
      ]).size === 4,
    homeMetaFromNativePages:
      homePages.en?.meta?.title === 'Factory-direct wheels and industrial components' &&
      homePages.zh?.meta?.title === '工厂直供轮毂与工业部件定制' &&
      homePages.th?.meta?.title === 'ล้อแม็กและชิ้นส่วนอุตสาหกรรมจากโรงงาน' &&
      homePages.ar?.meta?.title === 'جنوط ومكوّنات صناعية مباشرة من المصنع',
    homeMetaLocalized:
      new Set(
        ['en', 'zh', 'th', 'ar'].map((locale) => homePages[locale]?.meta?.description),
      ).size === 4 &&
      homePages.zh?.meta?.image !== undefined,
    compareSeeded: Boolean(compareZh?.meta?.title?.includes('并排对比') && compareZh?.meta?.description),
    fallbackRoutesHaveNoMetaOverride:
      Boolean(searchZh && !searchZh.meta?.title && !searchZh.meta?.description),
  }

  record('api', { checks, routes, productId })
  globalThis.__pageMetaProductId = productId
  globalThis.__pageMetaOriginal = {
    title: productsZh?.meta?.title ?? '',
    description: productsZh?.meta?.description ?? '',
  }
}

// ---------------------------------------------------------------------------
// 2. Rendered HTML <title> / description / OG from Payload meta + fallback
// ---------------------------------------------------------------------------
{
  const home = await fetchMeta('/zh')
  const homeAr = await fetchMeta('/ar')
  const productsAr = await fetchMeta('/ar/products')
  const compare = await fetchMeta('/zh/compare?ids=9,10')
  const search = await fetchMeta('/zh/search')
  const legal = await fetchMeta('/zh/legal')
  const rfq = await fetchMeta('/zh/rfq')

  const checks = {
    homeZh:
      home.status === 200 &&
      home.title === '工厂直供轮毂与工业部件定制 | Meridian' &&
      Boolean(home.description?.includes('Meridian 为全球经销商')) &&
      Boolean(home.ogTitle?.includes('工厂直供轮毂与工业部件定制')) &&
      Boolean(home.ogDescription?.includes('Meridian 为全球经销商')),
    homeAr:
      homeAr.status === 200 &&
      homeAr.title === 'جنوط ومكوّنات صناعية مباشرة من المصنع | Meridian' &&
      Boolean(homeAr.description?.includes('تصنع Meridian')),
    productsAr:
      productsAr.status === 200 &&
      productsAr.title === 'المنتجات · Meridian' &&
      Boolean(productsAr.description?.includes('صفِّ')) &&
      Boolean(productsAr.ogTitle?.includes('المنتجات')),
    compare:
      compare.status === 200 &&
      compare.title === '多款产品并排对比 · Meridian' &&
      Boolean(compare.description?.includes('对比规格')),
    searchFallback:
      search.status === 200 &&
      search.title === '搜索型号、关键词与应用场景 · Meridian' &&
      Boolean(search.description?.includes('按型号、技术关键词')),
    legal:
      legal.status === 200 &&
      legal.title === '法律信息 · Meridian' &&
      Boolean(legal.description?.includes('法律占位内容')),
    rfqFallback:
      rfq.status === 200 &&
      rfq.title === '询盘 / RFQ · Meridian' &&
      Boolean(rfq.description?.includes('填写需求后')),
  }

  record('rendered', { checks, home, homeAr, productsAr, compare, search, legal, rfq })
}

// ---------------------------------------------------------------------------
// 3. Admin edit roundtrip: PATCH page-meta in Payload -> live page metadata
// ---------------------------------------------------------------------------
{
  const loginRes = await fetch(`${baseURL}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: labEmail, password: labPassword }),
  })
  const login = await loginRes.json()
  const token = login.token
  const id = globalThis.__pageMetaProductId
  const original = globalThis.__pageMetaOriginal
  const stamp = Date.now().toString().slice(-6)
  const qaTitle = `QA 产品中心标题 ${stamp}`
  const qaDescription = `QA meta description ${stamp} — 用于验证 Payload 后台可管理页面 Meta。`

  const patch = async (payload) => {
    const res = await fetch(`${baseURL}/api/page-meta/${id}?locale=zh`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `JWT ${token}` },
      body: JSON.stringify(payload),
    })
    return res.status
  }

  const updateStatus = await patch({ meta: { title: qaTitle, description: qaDescription } })
  const zhAfter = await fetchMeta('/zh/products')
  const enAfter = await fetchMeta('/en/products')
  const arAfter = await fetchMeta('/ar/products')

  const restoreStatus = await patch({
    meta: { title: original.title, description: original.description },
  })
  await new Promise((resolve) => setTimeout(resolve, 300))
  const zhRestored = await fetchMeta('/zh/products')

  const checks = {
    patchOk: updateStatus === 200,
    titleUpdatedFromPayload:
      zhAfter.title === `${qaTitle} · Meridian` && Boolean(zhAfter.ogTitle?.includes(qaTitle)),
    descriptionUpdatedFromPayload:
      zhAfter.description === qaDescription && zhAfter.ogDescription === qaDescription,
    otherLocalesUnaffected:
      enAfter.title === 'Products · Meridian' && arAfter.title === 'المنتجات · Meridian',
    restoreOk:
      restoreStatus === 200 &&
      zhRestored.title === '产品中心 · Meridian' &&
      zhRestored.description === original.description,
  }

  record('admin-roundtrip', { checks, qaTitle, zhAfter, enAfter, arAfter, zhRestored })
}

// ---------------------------------------------------------------------------
// 4. Admin UI: page-meta record editable with the SEO meta fields
// ---------------------------------------------------------------------------
{
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  const consoleErrors = []
  const pageErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => pageErrors.push(String(err)))

  await context.request.post(`${baseURL}/api/users/login`, {
    data: { email: labEmail, password: labPassword },
  })
  const loginRes = await context.request.post(`${baseURL}/api/users/login`, {
    data: { email: labEmail, password: labPassword },
  })
  const { token } = await loginRes.json()
  await context.addCookies([{ name: 'payload-token', value: token, domain: 'localhost', path: '/' }])

  const id = globalThis.__pageMetaProductId
  const original = globalThis.__pageMetaOriginal

  await page.goto(`${baseURL}/admin/collections/page-meta/${id}?locale=zh`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1500)

  const ui = await page.evaluate((original) => {
    const text = document.body.innerText
    const values = [...document.querySelectorAll('input, textarea')].map((el) => el.value)
    return {
      hasHeading: text.includes('页面标识') || text.includes('Route key'),
      hasMetaLabel: text.includes('Meta 标题') || text.includes('Meta title'),
      hasDescriptionLabel: text.includes('Meta 描述') || text.includes('Meta description'),
      hasOgImageLabel: text.includes('社交分享图') || text.includes('OG image'),
      hasPreview: text.includes('SEO') || text.includes('Meta'),
      routeValue: values.includes('products'),
      titleSaved: values.some((value) => value.includes(original.title)),
      descriptionSaved: values.some((value) => value.includes(original.description.slice(0, 12))),
    }
  }, original)
  await page.screenshot({ path: path.join(evidenceDir, 'payload-page-meta-admin.png'), fullPage: true })

  // Admin list: all fixed-route page meta entries visible.
  await page.goto(`${baseURL}/admin/collections/page-meta?locale=zh`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)
  const listText = await page.locator('body').innerText()
  await page.screenshot({ path: path.join(evidenceDir, 'payload-page-meta-list.png') })

  const checks = {
    adminPageLoads: ui.hasHeading && ui.routeValue,
    seoFieldsRendered: ui.hasMetaLabel && ui.hasDescriptionLabel && ui.hasOgImageLabel,
    savedValuesVisible: ui.titleSaved && ui.descriptionSaved,
    listShowsRoutes: ['home', 'products', 'compare', 'search', 'rfq', 'legal'].every((route) =>
      listText.includes(route),
    ),
    noConsoleErrors: consoleErrors.length === 0,
    noPageErrors: pageErrors.length === 0,
  }

  record('admin-ui', { checks, ui, consoleErrors, pageErrors })
  await context.close()
}

await browser.close()
report.failed = failed
await fs.writeFile(path.join(evidenceDir, 'verify-page-meta.json'), JSON.stringify(report, null, 2))
console.log(`\nOverall: ${failed ? 'FAIL' : 'PASS'}`)
process.exit(failed ? 1 : 0)
