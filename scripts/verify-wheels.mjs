const labEmail = process.env.PAYLOAD_EMAIL
if (!labEmail) throw new Error('Set PAYLOAD_EMAIL locally')
const labPassword = process.env.PAYLOAD_PASSWORD
if (!labPassword) throw new Error('Set PAYLOAD_PASSWORD locally')
import { chromium, request } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'

const baseURL = process.env.BASE_URL || 'http://localhost:3000'
const evidenceDir = path.resolve('docs/evidence')
await fs.mkdir(evidenceDir, { recursive: true })

const report = { baseURL, checkedAt: new Date().toISOString(), api: {}, flows: {} }
let failed = false

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const api = await request.newContext({ baseURL })

async function getJson(url) {
  const res = await api.get(url)
  const data = await res.json().catch(() => null)
  return { status: res.status(), data }
}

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

async function openPage(viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 })
  const page = await context.newPage()
  const consoleErrors = []
  const pageErrors = []
  const failedRequests = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => pageErrors.push(String(err)))
  page.on('requestfailed', (req) => {
    const failure = req.failure()?.errorText || ''
    if (failure === 'net::ERR_ABORTED') return
    failedRequests.push(`${req.method()} ${req.url()} :: ${failure}`)
  })
  return { context, page, consoleErrors, pageErrors, failedRequests }
}

function errorPayload(errors) {
  return {
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
}

// ---------------------------------------------------------------------------
// 1. API: category templates + localized labels + wheel products
// ---------------------------------------------------------------------------
{
  const zhCats = await getJson('/api/product-categories?locale=zh&depth=0&limit=20')
  const forged = zhCats.data?.docs?.find((doc) => doc.slug === 'forged-wheels')
  const flow = zhCats.data?.docs?.find((doc) => doc.slug === 'flow-formed-wheels')
  const keysOf = (doc) => (doc?.attributes ?? []).map((attribute) => attribute.key)
  const byKey = (doc, key) => (doc?.attributes ?? []).find((attribute) => attribute.key === key)
  const forgedKeys = keysOf(forged)
  const flowKeys = keysOf(flow)
  const commonKeys = [
    'diameter',
    'widthJ',
    'pcd',
    'centerBore',
    'centerCap',
    'weight',
    'offset',
    'loadRating',
    'finish',
    'origin',
    'material',
  ]

  const enCats = await getJson('/api/product-categories?locale=en&depth=0&limit=20')
  const forgedEn = enCats.data?.docs?.find((doc) => doc.slug === 'forged-wheels')
  const flowEn = enCats.data?.docs?.find((doc) => doc.slug === 'flow-formed-wheels')
  const arCats = await getJson('/api/product-categories?locale=ar&depth=0&limit=20')
  const forgedAr = arCats.data?.docs?.find((doc) => doc.slug === 'forged-wheels')

  const fw = await getJson('/api/products?where[model][equals]=FW-19&depth=1&locale=zh&limit=1')
  const ff = await getJson('/api/products?where[model][equals]=FF-18&depth=1&locale=zh&limit=1')
  const fwDoc = fw.data?.docs?.[0]
  const ffDoc = ff.data?.docs?.[0]
  const fwVariants = JSON.parse(fwDoc?.variants || '[]')
  const ffVariants = JSON.parse(ffDoc?.variants || '[]')

  const checks = {
    categoriesStatus:
      zhCats.status === 200 &&
      enCats.status === 200 &&
      arCats.status === 200 &&
      zhCats.data?.docs?.length === 2,
    categoryNamesZh: forged?.name === '锻造轮毂' && flow?.name === '旋压轮毂',
    categoryNamesEn: forgedEn?.name === 'Forged Wheels' && flowEn?.name === 'Flow-Formed Wheels',
    categoryNameAr: forgedAr?.name === 'عجلات مطروقة',
    forgedAttributes:
      commonKeys.every((key) => forgedKeys.includes(key)) &&
      forgedKeys.includes('forgingProcess') &&
      !forgedKeys.includes('flowFormingProcess'),
    flowFormedAttributes:
      commonKeys.every((key) => flowKeys.includes(key)) &&
      flowKeys.includes('flowFormingProcess') &&
      !flowKeys.includes('forgingProcess'),
    diameterDefinition:
      byKey(forged, 'diameter')?.type === 'select' &&
      byKey(forged, 'diameter')?.label === '尺寸（直径）' &&
      byKey(forged, 'diameter')?.unit === '"' &&
      byKey(forged, 'diameter')?.required === true &&
      byKey(forged, 'diameter')?.highlight === true &&
      byKey(forged, 'diameter')?.options?.map((option) => option.value).join(',') ===
        '17,18,19,20,21,22' &&
      byKey(forged, 'diameter')?.options?.every((option) => !option.label.includes('"')),
    widthDefinition:
      byKey(forged, 'widthJ')?.label === '尺寸（J 值）' &&
      byKey(forged, 'widthJ')?.options?.some((option) => option.value === '8.5J'),
    pcdDefinition:
      byKey(forged, 'pcd')?.label === '孔距 PCD' &&
      byKey(forged, 'pcd')?.group === '安装参数' &&
      byKey(forged, 'pcd')?.type === 'text',
    centerBoreDefinition:
      byKey(forged, 'centerBore')?.label === '中心孔' &&
      byKey(forged, 'centerBore')?.type === 'number' &&
      byKey(forged, 'centerBore')?.unit === 'mm' &&
      byKey(forged, 'centerBore')?.filterable === true,
    centerCapDefinition:
      byKey(forged, 'centerCap')?.label === '中心盖' &&
      byKey(forged, 'centerCap')?.type === 'text' &&
      byKey(forged, 'centerCap')?.highlight === true,
    weightDefinition:
      byKey(forged, 'weight')?.label === '重量' &&
      byKey(forged, 'weight')?.type === 'number' &&
      byKey(forged, 'weight')?.unit === 'kg',
    finishDefinition:
      byKey(forged, 'finish')?.type === 'select' &&
      byKey(forged, 'finish')?.options?.length === 5 &&
      byKey(forged, 'finish')?.options?.some((option) => option.label === '拉丝灰'),
    forgedMaterialAndProcess:
      byKey(forged, 'material')?.options?.some((option) => option.label === '6061-T6 铝合金') &&
      byKey(forged, 'material')?.options?.some((option) => option.label === '7075-T6 铝合金') &&
      byKey(forged, 'forgingProcess')?.label === '锻造工艺' &&
      byKey(forged, 'forgingProcess')?.options?.some((option) => option.label === '单片锻造 Monoblock'),
    flowMaterialAndProcess:
      byKey(flow, 'material')?.options?.length === 1 &&
      byKey(flow, 'material')?.options?.[0]?.label === 'A356 铝合金' &&
      byKey(flow, 'flowFormingProcess')?.label === '旋压工艺' &&
      byKey(flow, 'flowFormingProcess')?.options?.some((option) => option.label === '轻量化旋压'),
    enLocalizedTemplate:
      byKey(forgedEn, 'diameter')?.label === 'Diameter' &&
      byKey(forgedEn, 'weight')?.group === 'Performance & construction' &&
      byKey(forgedEn, 'diameter')?.group === 'Size' &&
      byKey(forgedEn, 'material')?.options?.some((option) => option.label === '6061-T6 Aluminum'),
    arLocalizedTemplate:
      byKey(forgedAr, 'pcd')?.label === 'نمط الثقوب PCD' &&
      byKey(forgedAr, 'weight')?.label === 'الوزن',
    productsApi:
      fw.status === 200 &&
      ff.status === 200 &&
      fwDoc?.model === 'FW-19' &&
      ffDoc?.model === 'FF-18' &&
      fwDoc?.slug === 'fw-19-forged-wheel' &&
      ffDoc?.slug === 'ff-18-flow-formed-wheel',
    productsCategoriesPopulated:
      fwDoc?.category?.slug === 'forged-wheels' &&
      fwDoc?.category?.name === '锻造轮毂' &&
      ffDoc?.category?.slug === 'flow-formed-wheels' &&
      ffDoc?.category?.name === '旋压轮毂',
    forgedValues:
      fwDoc?.attributeValues?.diameter === '19' &&
      fwDoc?.attributeValues?.widthJ === '8.5J' &&
      fwDoc?.attributeValues?.pcd === '5×114.3' &&
      fwDoc?.attributeValues?.centerBore === '73.1' &&
      fwDoc?.attributeValues?.centerCap === '67.1 mm OEM cap' &&
      fwDoc?.attributeValues?.weight === '8.6' &&
      fwDoc?.attributeValues?.material === '6061-t6' &&
      fwDoc?.attributeValues?.forgingProcess === 'monoblock',
    flowValues:
      ffDoc?.attributeValues?.diameter === '18' &&
      ffDoc?.attributeValues?.widthJ === '8J' &&
      ffDoc?.attributeValues?.pcd === '5×112' &&
      ffDoc?.attributeValues?.centerBore === '66.6' &&
      ffDoc?.attributeValues?.weight === '9.4' &&
      ffDoc?.attributeValues?.material === 'a356' &&
      ffDoc?.attributeValues?.flowFormingProcess === 'lightweight',
    productPricingAndImages:
      fwDoc?.priceMin === 120 &&
      fwDoc?.priceMax === 425 &&
      fwDoc?.moq === 4 &&
      ffDoc?.priceMin === 95 &&
      ffDoc?.priceMax === 320 &&
      ffDoc?.moq === 4 &&
      typeof fwDoc?.image === 'object' &&
      fwDoc?.image?.url &&
      fwDoc?.gallery?.length === 3 &&
      ffDoc?.gallery?.length === 3,
    localizedVariants:
      fwVariants.some((group) => group.key === 'holes' && group.label === '孔数') &&
      fwVariants.some((group) => group.key === 'diameter' && group.label === '直径') &&
      fwVariants.some((group) => group.key === 'color' && group.label === '颜色') &&
      fwVariants.some((group) => group.key === 'color' && group.options?.length === 5) &&
      ffVariants.some((group) => group.key === 'diameter' && group.options?.length === 3),
  }

  report.api = checks
  if (!Object.values(checks).every(Boolean)) failed = true
  console.log(`${Object.values(checks).every(Boolean) ? 'PASS' : 'FAIL'} api-categories`)
  if (!Object.values(checks).every(Boolean)) {
    for (const [key, value] of Object.entries(checks)) {
      if (!value) console.log(`  check failed: ${key}`)
    }
  }
}

// ---------------------------------------------------------------------------
// 2. zh desktop: forged + flow-formed PDPs with dynamic attribute rendering
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors

  const fwUrl = `${baseURL}/zh/products/fw-19-forged-wheel`
  const fwRes = await page.goto(fwUrl, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)

  const specValue = async (key) =>
    (await page.locator(`[data-testid="spec-value-${key}"]`).innerText().catch(() => '')).trim()
  const keyAttrText = async (key) =>
    (await page.locator(`[data-testid="key-attr-${key}"]`).innerText().catch(() => '')).replace(/\s+/g, ' ').trim()

  const fwChecks = {
    status200: fwRes?.status() === 200,
    htmlLangZh: (await page.evaluate(() => document.documentElement.lang)) === 'zh',
    title: (await page.locator('[data-testid="product-title"]').innerText()).includes('FW-19 锻造轮毂'),
    categoryBadge: (await page.locator('[data-testid="product-category"]').innerText()).trim() === '锻造轮毂',
    price: (await page.locator('[data-testid="product-price"]').innerText()).includes('$120') &&
      (await page.locator('[data-testid="product-price"]').innerText()).includes('$425'),
    moq: (await page.locator('[data-testid="product-moq"]').innerText()).includes('4'),
    leadTime: (await page.locator('[data-testid="product-lead-time"]').innerText()).includes('12–20 天'),
    sold: (await page.locator('[data-testid="product-purchase-panel"]').innerText()).includes('已售 18 件'),
    keyAttributesCount: (await page.locator('[data-testid="key-attributes"] [data-testid^="key-attr-"]').count()) === 9,
    keyAttributesValues:
      (await keyAttrText('diameter')).includes('19"') &&
      (await keyAttrText('widthJ')).includes('8.5J') &&
      (await keyAttrText('pcd')).includes('5×114.3') &&
      (await keyAttrText('centerBore')).includes('73.1 mm') &&
      (await keyAttrText('centerCap')).includes('67.1 mm OEM cap') &&
      (await keyAttrText('weight')).includes('8.6 kg') &&
      (await keyAttrText('offset')).includes('35 mm') &&
      (await keyAttrText('finish')).includes('拉丝灰') &&
      (await keyAttrText('material')).includes('6061-T6 铝合金'),
    dynamicSpecsCount: (await page.locator('[data-testid^="spec-row-"]').count()) === 12,
    dynamicSpecsValues:
      (await specValue('diameter')) === '19"' &&
      (await specValue('widthJ')) === '8.5J' &&
      (await specValue('pcd')) === '5×114.3' &&
      (await specValue('centerBore')) === '73.1 mm' &&
      (await specValue('centerCap')) === '67.1 mm OEM cap' &&
      (await specValue('weight')) === '8.6 kg' &&
      (await specValue('offset')) === '35 mm' &&
      (await specValue('loadRating')) === '850 kg' &&
      (await specValue('finish')) === '拉丝灰' &&
      (await specValue('material')) === '6061-T6 铝合金' &&
      (await specValue('forgingProcess')) === '单片锻造 Monoblock' &&
      (await specValue('origin')) === 'Zhejiang, China',
    groupedSpecHeadings: (() => {
      return page.locator('[data-testid="specs-table"]').innerText().then((text) =>
        ['尺寸', '安装参数', '外观与附件', '性能与工艺', '基本信息'].every((group) => text.includes(group)),
      )
    })(),
    variantGroups:
      (await page.locator('[data-testid="variant-group-holes"]').isVisible()) &&
      (await page.locator('[data-testid="variant-group-diameter"]').isVisible()) &&
      (await page.locator('[data-testid="variant-group-color"]').isVisible()),
    variantOptionCounts:
      (await page.locator('[data-testid="variant-group-holes"] button').count()) === 3 &&
      (await page.locator('[data-testid="variant-group-diameter"] button').count()) === 4 &&
      (await page.locator('[data-testid="variant-group-color"] button').count()) === 5,
    variantLabels:
      (await page.locator('[data-testid="variant-group-holes"]').innerText()).includes('孔数') &&
      (await page.locator('[data-testid="variant-group-diameter"]').innerText()).includes('19"') &&
      (await page.locator('[data-testid="variant-group-color"]').innerText()).includes('拉丝灰'),
    customizations:
      (await page.locator('[data-testid="customization-options"] > div').count()) === 2 &&
      (await page.locator('[data-testid="customization-options"]').innerText()).includes('定制中心盖 Logo') &&
      (await page.locator('[data-testid="customization-options"]').innerText()).includes('+$8') &&
      (await page.locator('[data-testid="customization-options"]').innerText()).includes('定制表面颜色'),
  }

  // groupedSpecHeadings returns a Promise; resolve it before checking
  fwChecks.groupedSpecHeadings = await fwChecks.groupedSpecHeadings
  fwChecks.variantInteraction = await (async () => {
    await page.locator('[data-testid="variant-color-2"]').click()
    await page.waitForTimeout(150)
    const colorText = await page.locator('[data-testid="selected-variants"]').innerText()
    await page.locator('[data-testid="variant-holes-1"]').click()
    await page.waitForTimeout(150)
    const holesText = await page.locator('[data-testid="selected-variants"]').innerText()
    return colorText.includes('亮黑') && holesText.includes('4') &&
      (await page.locator('[data-testid="variant-color-2"]').getAttribute('aria-pressed')) === 'true'
  })()

  await page.goto(fwUrl, { waitUntil: 'networkidle' })
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(evidenceDir, 'pdp-zh-wheel-forged.png'), fullPage: true })

  // Flow-formed product uses its own category template
  const ffUrl = `${baseURL}/zh/products/ff-18-flow-formed-wheel`
  const ffRes = await page.goto(ffUrl, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  const ffSpecsText = await page.locator('[data-testid="specs-table"]').innerText()

  const ffChecks = {
    status200: ffRes?.status() === 200,
    title: (await page.locator('[data-testid="product-title"]').innerText()).includes('FF-18 旋压轮毂'),
    categoryBadge: (await page.locator('[data-testid="product-category"]').innerText()).trim() === '旋压轮毂',
    price: (await page.locator('[data-testid="product-price"]').innerText()).includes('$95') &&
      (await page.locator('[data-testid="product-price"]').innerText()).includes('$320'),
    flowProcessValue: (await specValue('flowFormingProcess')) === '轻量化旋压',
    materialValue: (await specValue('material')) === 'A356 铝合金',
    coreValues:
      (await specValue('diameter')) === '18"' &&
      (await specValue('widthJ')) === '8J' &&
      (await specValue('pcd')) === '5×112' &&
      (await specValue('centerBore')) === '66.6 mm' &&
      (await specValue('weight')) === '9.4 kg' &&
      (await specValue('offset')) === '42 mm',
    noForgingProcess: (await page.locator('[data-testid="spec-row-forgingProcess"]').count()) === 0,
    templateDifference:
      ffSpecsText.includes('旋压工艺') &&
      ffSpecsText.includes('轻量化旋压') &&
      !ffSpecsText.includes('锻造工艺'),
    variantDiameters:
      (await page.locator('[data-testid="variant-group-diameter"] button').count()) === 3 &&
      (await page.locator('[data-testid="variant-group-diameter"]').innerText()).includes('18"'),
    keyAttributesCount: (await page.locator('[data-testid="key-attributes"] [data-testid^="key-attr-"]').count()) === 9,
  }

  await page.screenshot({ path: path.join(evidenceDir, 'pdp-zh-wheel-flow-formed.png'), fullPage: true })

  const checks = {
    ...Object.fromEntries(Object.entries(fwChecks).map(([k, v]) => [`fw_${k}`, v])),
    ...Object.fromEntries(Object.entries(ffChecks).map(([k, v]) => [`ff_${k}`, v])),
    noOverflow: await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    noConsoleErrors: errors.consoleErrors.length === 0,
    noPageErrors: errors.pageErrors.length === 0,
    noFailedRequests: errors.failedRequests.length === 0,
  }

  record('zh-desktop-pdp', {
    formula: 'dynamic category attributes',
    screenshots: ['docs/evidence/pdp-zh-wheel-forged.png', 'docs/evidence/pdp-zh-wheel-flow-formed.png'],
    checks,
    ...errorPayload(errors),
  })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 3. ar desktop RTL + th mobile
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors
  const url = `${baseURL}/ar/products/fw-19-forged-wheel`
  const res = await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  const specValue = async (key) => (await page.locator(`[data-testid="spec-value-${key}"]`).innerText().catch(() => '')).trim()
  const html = await page.evaluate(() => ({ lang: document.documentElement.lang, dir: document.documentElement.dir }))
  const specText = await page.locator('[data-testid="specs-table"]').innerText()
  const keyText = await page.locator('[data-testid="key-attributes"]').innerText()
  const overflow = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, viewport: window.innerWidth }))
  await page.screenshot({ path: path.join(evidenceDir, 'pdp-ar-wheel-forged.png'), fullPage: true })

  const checks = {
    status200: res?.status() === 200,
    htmlArRtl: html.lang === 'ar' && html.dir === 'rtl',
    title: (await page.locator('[data-testid="product-title"]').innerText()).includes('FW-19'),
    categoryBadge: (await page.locator('[data-testid="product-category"]').innerText()).trim() === 'عجلات مطروقة',
    arabicLabels:
      specText.includes('القطر') &&
      specText.includes('العرض (J)') &&
      specText.includes('نمط الثقوب PCD') &&
      specText.includes('فتحة المركز') &&
      specText.includes('غطاء المركز') &&
      specText.includes('الوزن') &&
      specText.includes('الإزاحة ET') &&
      specText.includes('التشطيب') &&
      specText.includes('عملية الطرق') &&
      specText.includes('المادة'),
    arabicValues:
      (await specValue('diameter')) === '19"' &&
      (await specValue('widthJ')) === '8.5J' &&
      (await specValue('pcd')) === '5×114.3' &&
      (await specValue('centerBore')) === '73.1 mm' &&
      (await specValue('weight')) === '8.6 kg' &&
      (await specValue('finish')) === 'رمادي مصقول' &&
      (await specValue('material')) === 'ألمنيوم 6061-T6' &&
      (await specValue('forgingProcess')) === 'قطعة واحدة Monoblock',
    keyAttributesArabic:
      keyText.includes('القطر') && keyText.includes('الوزن') && keyText.includes('19"') && keyText.includes('8.6 kg'),
    noOverflow: overflow.doc <= overflow.viewport + 1,
    noErrors: errors.consoleErrors.length === 0 && errors.pageErrors.length === 0 && errors.failedRequests.length === 0,
  }

  record('ar-desktop-rtl', {
    url,
    screenshot: 'docs/evidence/pdp-ar-wheel-forged.png',
    checks,
    ...errorPayload(errors),
  })
  await errors.context.close()
}

{
  const errors = await openPage({ width: 390, height: 844 })
  const { page } = errors
  const url = `${baseURL}/th/products/ff-18-flow-formed-wheel`
  const res = await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  const specValue = async (key) => (await page.locator(`[data-testid="spec-value-${key}"]`).innerText().catch(() => '')).trim()
  const html = await page.evaluate(() => document.documentElement.lang)
  const specText = await page.locator('[data-testid="specs-table"]').innerText()
  const overflow = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, viewport: window.innerWidth }))
  await page.screenshot({ path: path.join(evidenceDir, 'pdp-th-wheel-mobile.png'), fullPage: true })

  const checks = {
    status200: res?.status() === 200,
    htmlLangTh: html === 'th',
    title: (await page.locator('[data-testid="product-title"]').innerText()).includes('FF-18'),
    categoryBadge: (await page.locator('[data-testid="product-category"]').innerText()).trim() === 'ล้อขึ้นรูปด้วยการปั่น',
    thaiLabels:
      specText.includes('ขนาด') &&
      specText.includes('การติดตั้ง') &&
      specText.includes('กระบวนการขึ้นรูปด้วยการปั่น') &&
      specText.includes('ข้อมูลจำเพาะ'),
    thaiValues:
      (await specValue('diameter')) === '18"' &&
      (await specValue('widthJ')) === '8J' &&
      (await specValue('pcd')) === '5×112' &&
      (await specValue('weight')) === '9.4 kg' &&
      (await specValue('material')) === 'อะลูมิเนียม A356' &&
      (await specValue('flowFormingProcess')) === 'ขึ้นรูปแบบเบา',
    keyAttributesVisible: await page.locator('[data-testid="key-attributes"]').isVisible(),
    noOverflow: overflow.doc <= overflow.viewport + 1,
    noErrors: errors.consoleErrors.length === 0 && errors.pageErrors.length === 0 && errors.failedRequests.length === 0,
  }

  record('th-mobile', {
    url,
    screenshot: 'docs/evidence/pdp-th-wheel-mobile.png',
    checks,
    ...errorPayload(errors),
  })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 4. Admin: dynamic attribute inputs generated from selected category
// ---------------------------------------------------------------------------
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } })
  const page = await context.newPage()
  const consoleErrors = []
  const pageErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => pageErrors.push(String(err)))

  const login = await context.request.post(`${baseURL}/api/users/login`, {
    data: { email: labEmail, password: labPassword },
  })
  const { token } = await login.json()
  await context.addCookies([{ name: 'payload-token', value: token, domain: 'localhost', path: '/' }])

  await page.goto(`${baseURL}/admin/collections/products/9?locale=zh`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  await page.getByText('品类参数', { exact: true }).first().click()
  await page.waitForSelector('[data-testid="category-attributes-field"]', { timeout: 8000 })
  await page.waitForSelector('[data-testid="attr-field-diameter"]', { timeout: 8000 })
  await page.waitForTimeout(250)

  const adminValues = {}
  for (const key of [
    'diameter',
    'widthJ',
    'pcd',
    'centerBore',
    'centerCap',
    'weight',
    'offset',
    'loadRating',
    'finish',
    'origin',
    'material',
    'forgingProcess',
  ]) {
    const locator = page.locator(`[data-testid="attr-field-${key}"]`)
    adminValues[key] = (await locator.count()) ? await locator.inputValue() : null
  }
  const fieldText = await page.locator('[data-testid="category-attributes-field"]').innerText()
  const groupTitles = await page.locator('[data-testid^="attr-group-"]').evaluateAll((els) =>
    els.map((el) => el.innerText.split('\n')[0].trim()),
  )
  const templateName = await page.locator('[data-testid="category-attributes-template-name"]').innerText()
  await page.screenshot({ path: path.join(evidenceDir, 'payload-wheel-product-admin.png'), fullPage: true })

  // Category admin template screenshot (collapsed rows)
  await page.goto(`${baseURL}/admin/collections/product-categories/1?locale=zh`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1600)
  const categoryText = await page.locator('body').innerText()
  await page.screenshot({ path: path.join(evidenceDir, 'payload-wheel-category-admin.png') })

  const categoryAdminShowsTemplate =
    categoryText.includes('锻造轮毂') &&
    categoryText.includes('参数模板') &&
    categoryText.includes('尺寸（直径）')

  // Flow-formed product admin exposes its own template field
  await page.goto(`${baseURL}/admin/collections/products/10?locale=zh`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  await page.getByText('品类参数', { exact: true }).first().click()
  await page.waitForSelector('[data-testid="attr-field-flowFormingProcess"]', { timeout: 8000 })
  await page.waitForTimeout(200)
  const flowAdminFields = {
    flowProcess: await page.locator('[data-testid="attr-field-flowFormingProcess"]').inputValue(),
    material: await page.locator('[data-testid="attr-field-material"]').inputValue(),
    hasForgingField: (await page.locator('[data-testid="attr-field-forgingProcess"]').count()) > 0,
    template: await page.locator('[data-testid="category-attributes-template-name"]').innerText(),
  }

  const checks = {
    loginOk: login.status() === 200 && Boolean(token),
    dynamicFieldVisible: await page.locator('[data-testid="category-attributes-field"]').isVisible(),
    templateZh: templateName.includes('锻造轮毂') && templateName.includes('forged-wheels'),
    groupsZh:
      groupTitles.length === 5 &&
      groupTitles.some((title) => title.includes('尺寸')) &&
      groupTitles.some((title) => title.includes('安装参数')) &&
      groupTitles.some((title) => title.includes('外观与附件')) &&
      groupTitles.some((title) => title.includes('性能与工艺')) &&
      groupTitles.some((title) => title.includes('基本信息')),
    labelsZh:
      fieldText.includes('尺寸（直径）') &&
      fieldText.includes('尺寸（J 值）') &&
      fieldText.includes('孔距 PCD') &&
      fieldText.includes('中心孔') &&
      fieldText.includes('中心盖') &&
      fieldText.includes('重量') &&
      fieldText.includes('偏距 ET') &&
      fieldText.includes('载荷') &&
      fieldText.includes('表面处理') &&
      fieldText.includes('产地') &&
      fieldText.includes('材质') &&
      fieldText.includes('锻造工艺'),
    inputValues:
      adminValues.diameter === '19' &&
      adminValues.widthJ === '8.5J' &&
      adminValues.pcd === '5×114.3' &&
      adminValues.centerBore === '73.1' &&
      adminValues.centerCap === '67.1 mm OEM cap' &&
      adminValues.weight === '8.6' &&
      adminValues.offset === '35' &&
      adminValues.loadRating === '850' &&
      adminValues.finish === 'brushed-grey' &&
      adminValues.origin === 'Zhejiang, China' &&
      adminValues.material === '6061-t6' &&
      adminValues.forgingProcess === 'monoblock',
    categoryAdminShowsTemplate,
    flowFormedAdminTemplate:
      flowAdminFields.flowProcess === 'lightweight' &&
      flowAdminFields.material === 'a356' &&
      flowAdminFields.hasForgingField === false &&
      flowAdminFields.template.includes('旋压轮毂'),
    noConsoleErrors: consoleErrors.length === 0,
    noPageErrors: pageErrors.length === 0,
  }

  record('admin-dynamic-field', {
    observed: {
      adminValues,
      groupTitles,
      templateName,
      flowAdminFields,
      categoryPageHasWheelTemplate: categoryText.includes('锻造轮毂'),
    },
    screenshots: [
      'docs/evidence/payload-wheel-product-admin.png',
      'docs/evidence/payload-wheel-category-admin.png',
    ],
    checks,
    consoleErrors,
    pageErrors,
    failedRequests: [],
  })
  await context.close()
}

await browser.close()
report.pass = !failed
report.failed = Object.entries(report.flows)
  .filter(([, flow]) => !flow.pass)
  .map(([name]) => name)
await fs.writeFile(path.join(evidenceDir, 'verify-wheels.json'), JSON.stringify(report, null, 2))
console.log(`\nOverall: ${report.pass ? 'PASS' : 'FAIL'} (${report.failed.join(', ') || 'no failures'})`)
process.exit(report.pass ? 0 : 1)
