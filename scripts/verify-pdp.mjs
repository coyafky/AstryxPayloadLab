import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'

const baseURL = process.env.BASE_URL || 'http://localhost:3000'
const evidenceDir = path.resolve('docs/evidence')
await fs.mkdir(evidenceDir, { recursive: true })

const report = {
  baseURL,
  checkedAt: new Date().toISOString(),
  flows: {},
}
let failed = false

const browser = await chromium.launch({ channel: 'chrome', headless: true })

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

function noErrors(errors) {
  return {
    noConsoleErrors: errors.consoleErrors.length === 0,
    noPageErrors: errors.pageErrors.length === 0,
    noFailedRequests: errors.failedRequests.length === 0,
  }
}

function errorSummary(errors) {
  return {
    consoleErrors: errors.consoleErrors ?? [],
    pageErrors: errors.pageErrors ?? [],
    failedRequests: errors.failedRequests ?? [],
  }
}

function record(name, payload) {
  payload.errors = errorSummary(payload.errors ?? {})
  const flat = {}
  for (const [key, value] of Object.entries(payload.checks ?? {})) {
    flat[key] = value
  }
  const allPassed = Object.values(flat).every(Boolean)
  report.flows[name] = {
    ...payload,
    checks: flat,
    pass: allPassed && Object.values(noErrors(payload.errors)).every(Boolean),
  }
  if (!report.flows[name].pass) failed = true
  console.log(`${report.flows[name].pass ? 'PASS' : 'FAIL'} ${name}`)
  if (!report.flows[name].pass) {
    for (const [k, v] of Object.entries(flat)) if (!v) console.log(`  check failed: ${k}`)
    console.log('  errors:', payload.errors)
  }
}

// ---------------------------------------------------------------------------
// 1. zh desktop: full PDP content + interactions + lightbox + related + RFQ context
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors
  const url = `${baseURL}/zh/products/px-200-industrial-centrifugal-pump`
  const res = await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)

  const checks = {
    status200: res?.status() === 200,
    htmlLangZh: (await page.evaluate(() => document.documentElement.lang)) === 'zh',
    title: (await page.locator('[data-testid="product-title"]').innerText()).includes('PX-200 工业离心泵'),
    topNavVisible: await page.locator('[data-testid="site-topnav"]').isVisible(),
    footerVisible: await page.locator('[data-testid="site-footer"]').isVisible(),
    singleFooter: (await page.locator('footer').count()) === 1,
    noTemplateHeader: (await page.getByRole('link', { name: 'Posts', exact: true }).count()) === 0,
  }

  const crumbLinks = page.locator('nav[aria-label="面包屑导航"] a')
  checks.breadcrumbCount = (await crumbLinks.count()) === 2
  checks.breadcrumbHomeHref = (await crumbLinks.nth(0).getAttribute('href')) === '/zh/nav-lab'
  checks.breadcrumbProductsHref = (await crumbLinks.nth(1).getAttribute('href')) === '/zh/search'
  checks.breadcrumbCurrent = (await page.locator('nav[aria-label="面包屑导航"]').innerText()).includes('PX-200 工业离心泵')

  const mainImage = page.locator('[data-testid="gallery-main-image"]')
  const initialSrc = await mainImage.getAttribute('src')
  const galleryMeta = await mainImage.evaluate((img) => ({
    loaded: img.complete && img.naturalWidth > 0,
    alt: img.getAttribute('alt'),
  }))
  checks.mainImageLoaded = galleryMeta.loaded
  checks.mainImageAlt = Boolean(galleryMeta.alt && galleryMeta.alt.includes('PX-200'))
  checks.thumbCount = (await page.locator('[data-testid^="gallery-thumb-"]').count()) === 4
  checks.counterInitial = (await page.locator('[data-testid="gallery-counter"]').innerText()).trim() === '1 / 4'

  await page.locator('[data-testid="gallery-thumb-1"]').click()
  await page.waitForTimeout(150)
  const afterThumbSrc = await mainImage.getAttribute('src')
  checks.thumbChangesImage = Boolean(afterThumbSrc && afterThumbSrc !== initialSrc)
  checks.counterAfterThumb = (await page.locator('[data-testid="gallery-counter"]').innerText()).trim() === '2 / 4'

  await page.locator('[data-testid="gallery-next"]').click()
  await page.waitForTimeout(150)
  checks.nextChangesCounter = (await page.locator('[data-testid="gallery-counter"]').innerText()).trim() === '3 / 4'
  const nextSrc = await mainImage.getAttribute('src')
  checks.nextChangesImage = Boolean(nextSrc && nextSrc !== afterThumbSrc)

  await page.locator('[data-testid="gallery-prev"]').click()
  await page.waitForTimeout(150)
  checks.prevReturnsCounter = (await page.locator('[data-testid="gallery-counter"]').innerText()).trim() === '2 / 4'

  await page.locator('[data-testid="gallery-favorite"]').click()
  checks.favoritePressed = (await page.locator('[data-testid="gallery-favorite"]').getAttribute('aria-pressed')) === 'true'
  checks.favoriteLabel = (await page.locator('[data-testid="gallery-favorite"]').getAttribute('aria-label')) === '取消收藏'

  const compareBefore = await page.locator('[data-testid="gallery-compare"]').innerText()
  await page.locator('[data-testid="gallery-compare"]').click()
  const compareAfter = await page.locator('[data-testid="gallery-compare"]').innerText()
  checks.compareToggle =
    compareBefore.includes('加入对比') &&
    compareAfter.includes('已加入对比') &&
    (await page.locator('[data-testid="gallery-compare"]').getAttribute('aria-pressed')) === 'true'

  await page.locator('[data-testid="gallery-share"]').click()
  await page.waitForTimeout(200)
  checks.shareFeedback =
    (await page.locator('[data-testid="gallery-share"]').getAttribute('aria-label')) === '链接已复制'

  await page.screenshot({ path: path.join(evidenceDir, 'pdp-zh-desktop.png'), fullPage: true })

  // Lightbox open / close
  await page.locator('[data-testid="gallery-main-button"]').click()
  await page.waitForTimeout(400)
  const lightboxDialog = page.locator('dialog.astryx-lightbox').first()
  const lightboxOpen = await lightboxDialog
    .evaluate((el) => el.hasAttribute('open') && getComputedStyle(el).display !== 'none')
    .catch(() => false)
  await page.screenshot({ path: path.join(evidenceDir, 'pdp-zh-lightbox.png') })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  const lightboxClosed = !(await lightboxDialog
    .evaluate((el) => el.hasAttribute('open') && getComputedStyle(el).display !== 'none')
    .catch(() => false))
  checks.lightboxOpens = lightboxOpen
  checks.lightboxCloses = lightboxClosed

  // Gallery video tab
  await page.getByRole('tab', { name: '视频' }).click()
  await page.waitForTimeout(200)
  checks.videoTabVisible = await page.locator('[data-testid="gallery-video-panel"]').isVisible()
  checks.videoPanelText = (await page.locator('[data-testid="gallery-video-panel"]').innerText()).includes('工厂参观视频')
  await page.getByRole('tab', { name: '图片' }).click()
  await page.waitForTimeout(200)
  checks.photosTabRestored = await page.locator('[data-testid="gallery-main-image"]').isVisible()

  // Purchase panel
  const priceText = await page.locator('[data-testid="product-price"]').innerText()
  checks.priceRange = priceText.includes('$120') && priceText.includes('$430')
  const moqText = await page.locator('[data-testid="product-moq"]').innerText()
  checks.moq = moqText.includes('4') && moqText.includes('最小起订量')
  const leadText = await page.locator('[data-testid="product-lead-time"]').innerText()
  checks.leadTime = leadText.includes('7–15 天')
  const panelText = await page.locator('[data-testid="product-purchase-panel"]').innerText()
  checks.soldAndReviews = panelText.includes('已售 4 件') && panelText.includes('暂无评价')
  checks.vendorBadge = panelText.includes('认证供应商（演示）')

  checks.variantGroups = (await page.locator('[data-testid^="variant-group-"]').count()) === 3
  checks.variantInitialPressed =
    (await page.locator('[data-testid="variant-flow-0"]').getAttribute('aria-pressed')) === 'true'
  await page.locator('[data-testid="variant-flow-1"]').click()
  await page.waitForTimeout(150)
  checks.variantSelection =
    (await page.locator('[data-testid="variant-flow-1"]').getAttribute('aria-pressed')) === 'true' &&
    (await page.locator('[data-testid="variant-flow-0"]').getAttribute('aria-pressed')) === 'false' &&
    (await page.locator('[data-testid="selected-variants"]').innerText()).includes('25 m³/h')
  await page.locator('[data-testid="variant-finish-2"]').click()
  await page.waitForTimeout(150)
  checks.swatchSelection =
    (await page.locator('[data-testid="selected-variants"]').innerText()).includes('石墨黑') &&
    (await page.locator('[data-testid="variant-finish-2"] span').first().evaluate((el) => getComputedStyle(el).backgroundColor)) === 'rgb(31, 41, 55)'

  // Quantity change should flow into RFQ link
  const qtyInput = page.getByLabel('采购数量')
  await qtyInput.fill('10')
  await qtyInput.press('Enter')
  await qtyInput.blur()
  await page.waitForTimeout(300)
  const ctaHref = await page.locator('[data-testid="pdp-rfq-cta"]').getAttribute('href')
  checks.rfqCtaHref = ctaHref === '/zh/rfq?product=2&quantity=10'
  const contactHref = await page.locator('[data-testid="pdp-contact-cta"]').getAttribute('href')
  checks.contactHref = contactHref?.startsWith('mailto:sales@meridian-demo.example')

  const customText = await page.locator('[data-testid="customization-options"]').innerText()
  checks.customizations =
    (await page.locator('[data-testid="customization-options"] > div').count()) === 3 &&
    customText.includes('定制 Logo 与铭牌') &&
    customText.includes('+$0') &&
    customText.includes('起订量 4 件') &&
    customText.includes('定制包装')

  const supplierText = await page.locator('[data-testid="supplier-card"]').innerText()
  checks.supplierCard =
    supplierText.includes('Meridian 演示制造有限公司') &&
    supplierText.includes('中国 · 12 年') &&
    supplierText.includes('线上营收') &&
    supplierText.includes('98.6%') &&
    supplierText.includes('4.8/5')
  checks.supplierProfileHref =
    (await page.locator('[data-testid="supplier-profile-link"]').getAttribute('href')) === '/zh/nav-lab#factory'

  checks.specsTableRows = (await page.locator('[data-testid="specs-table"] tbody tr').count()) === 6
  const specsText = await page.locator('[data-testid="specs-table"]').innerText()
  checks.specsContent =
    specsText.includes('规格参数') &&
    specsText.includes('型号') &&
    specsText.includes('PX-200') &&
    specsText.includes('材质') &&
    specsText.includes('SS304 / SS316L') &&
    specsText.includes('认证') &&
    specsText.includes('CE, ISO 9906')

  const overviewText = await page.locator('[data-testid="product-overview"]').innerText()
  checks.overview = overviewText.includes('产品概览') && overviewText.includes('关键词') && overviewText.includes('应用场景')

  const relatedCards = page.locator('[data-testid^="related-product-"]')
  checks.relatedCount = (await relatedCards.count()) === 3
  const relatedText = await page.locator('[data-testid="related-products"]').innerText()
  checks.relatedContent = relatedText.includes('相关产品') && relatedText.includes('查看详情')
  const firstRelated = relatedCards.first().locator('a').first()
  const relatedHref = await firstRelated.getAttribute('href')
  checks.relatedHref = Boolean(relatedHref && relatedHref.startsWith('/zh/products/') && !relatedHref.endsWith('px-200-industrial-centrifugal-pump'))

  // Related product navigation
  await Promise.all([page.waitForURL(`**${relatedHref}`), firstRelated.click()])
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(250)
  checks.relatedNavigation =
    (await page.locator('[data-testid="product-title"]').isVisible()) &&
    !(await page.locator('[data-testid="product-title"]').innerText()).includes('PX-200 工业离心泵') &&
    (await page.locator('[data-testid="product-gallery"]').isVisible())

  // Back to PX-200 and submit RFQ CTA with selected quantity
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  const qtyInput2 = page.getByLabel('采购数量')
  await qtyInput2.fill('10')
  await qtyInput2.press('Enter')
  await qtyInput2.blur()
  await page.waitForTimeout(300)
  const ctaHref2 = await page.locator('[data-testid="pdp-rfq-cta"]').getAttribute('href')
  await Promise.all([page.waitForURL('**/zh/rfq**'), page.locator('[data-testid="pdp-rfq-cta"]').click()])
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(300)
  checks.rfqNavigation = page.url().includes('/zh/rfq?product=2') && page.url().includes('quantity=10') && ctaHref2 === '/zh/rfq?product=2&quantity=10'
  checks.rfqContext = (await page.locator('[data-testid="rfq-product-name"]').innerText()).includes('PX-200 工业离心泵')
  const quantityPrefill = await page.getByLabel('采购数量').first().inputValue().catch(() => '')
  checks.rfqQuantityPrefill = quantityPrefill === '10'
  checks.rfqQuantityVisible = await page.getByLabel('采购数量').first().isVisible().catch(() => false)

  checks.noHorizontalOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth <= window.innerWidth + 1
  })

  record('zh-desktop', {
    url,
    screenshot: 'docs/evidence/pdp-zh-desktop.png',
    lightboxScreenshot: 'docs/evidence/pdp-zh-lightbox.png',
    checks,
    errors,
  })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 2. ar desktop RTL
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors
  const url = `${baseURL}/ar/products/px-200-industrial-centrifugal-pump`
  const res = await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)

  const htmlInfo = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
  }))
  const title = await page.locator('[data-testid="product-title"]').innerText()
  const priceText = await page.locator('[data-testid="product-price"]').innerText()
  const moqText = await page.locator('[data-testid="product-moq"]').innerText()
  const specText = await page.locator('[data-testid="specs-table"]').innerText()
  const supplierText = await page.locator('[data-testid="supplier-card"]').innerText()
  const variantsText = await page.locator('[data-testid="product-purchase-panel"]').innerText()
  const crumbText = await page.locator('nav[aria-label="مسار التنقل"]').innerText()
  const rfqHref = await page.locator('[data-testid="pdp-rfq-cta"]').getAttribute('href')
  const overflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }))
  const galleryBox = await page.locator('[data-testid="product-gallery"]').boundingBox()
  const panelBox = await page.locator('[data-testid="product-purchase-panel"]').boundingBox()

  await page.screenshot({ path: path.join(evidenceDir, 'pdp-ar-desktop.png'), fullPage: true })

  const checks = {
    status200: res?.status() === 200,
    htmlLangAr: htmlInfo.lang === 'ar',
    htmlDirRtl: htmlInfo.dir === 'rtl',
    title: title.includes('مضخة'),
    price: priceText.includes('$120') && priceText.includes('$430'),
    moq: moqText.includes('4') && moqText.includes('الحد الأدنى للطلب'),
    specs: specText.includes('المواصفات') && specText.includes('SS304 / SS316L'),
    supplier: supplierText.includes('ملف المورّد') && supplierText.includes('98.6%'),
    variantsLocalized: variantsText.includes('معدل التدفق') && variantsText.includes('التشطيب'),
    breadcrumbRtl: crumbText.includes('الرئيسية') && crumbText.includes('المنتجات') && crumbText.includes('مضخة'),
    rfqHref: rfqHref === '/ar/rfq?product=2&quantity=4',
    noOverflow: overflow.doc <= overflow.viewport + 1,
    galleryVisible: Boolean(galleryBox && galleryBox.width > 200 && galleryBox.height > 200),
    panelVisible: Boolean(panelBox && panelBox.width > 200 && panelBox.height > 200),
  }
  checks.galleryMirroredInRtl = Boolean(galleryBox && panelBox && galleryBox.x > panelBox.x)

  // RTL interaction still works
  await page.locator('[data-testid="variant-flow-1"]').click()
  await page.waitForTimeout(150)
  checks.variantInteraction = (await page.locator('[data-testid="selected-variants"]').innerText()).includes('25 m³/h')

  record('ar-desktop-rtl', {
    url,
    screenshot: 'docs/evidence/pdp-ar-desktop.png',
    overflow,
    checks,
    errors,
  })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 3. th mobile
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 390, height: 844 })
  const { page } = errors
  const url = `${baseURL}/th/products/px-200-industrial-centrifugal-pump`
  const res = await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)

  const title = await page.locator('[data-testid="product-title"]').innerText()
  const galleryBox = await page.locator('[data-testid="product-gallery"]').boundingBox()
  const mainBox = await page.locator('[data-testid="gallery-main-image"]').boundingBox()
  const panelBox = await page.locator('[data-testid="product-purchase-panel"]').boundingBox()
  const supplierBox = await page.locator('[data-testid="supplier-card"]').boundingBox()
  const overflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }))
  const panelText = await page.locator('[data-testid="product-purchase-panel"]').innerText()
  const specsText = await page.locator('[data-testid="specs-table"]').innerText()
  const info = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
  }))

  await page.screenshot({ path: path.join(evidenceDir, 'pdp-th-mobile.png'), fullPage: true })

  const checks = {
    status200: res?.status() === 200,
    htmlLangTh: info.lang === 'th' && info.dir !== 'rtl',
    title: title.length > 0,
    galleryVisible:
      Boolean(galleryBox && mainBox && galleryBox.width > 250 && galleryBox.width <= 390 && mainBox.width > 200),
    panelVisible: Boolean(panelBox && panelBox.width > 250 && panelBox.width <= 390),
    stackedLayout: Boolean(
      mainBox && panelBox && supplierBox && panelBox.y > mainBox.y && supplierBox.y > panelBox.y,
    ),
    noOverflow: overflow.doc <= overflow.viewport + 1,
    variantsVisible: (await page.locator('[data-testid="variant-flow-0"]').isVisible()),
    variantThai: panelText.includes('ขอใบเสนอราคา') && panelText.includes('ระยะเวลาส่งมอบ'),
    specsThai: specsText.includes('ข้อมูลจำเพาะ') && specsText.includes('物料') === false && specsText.includes('รุ่น'),
    rfqHref: (await page.locator('[data-testid="pdp-rfq-cta"]').getAttribute('href')) === '/th/rfq?product=2&quantity=4',
    thumbsVisible: await page.locator('[data-testid="gallery-thumb-0"]').isVisible(),
  }
  checks.thumbsInsideViewport = await page.locator('[data-testid^="gallery-thumb-"]').evaluateAll(
    (els) => els.every((el) => el.getBoundingClientRect().left >= -1 && el.getBoundingClientRect().right <= window.innerWidth + 1),
  )

  await page.locator('[data-testid="variant-material-1"]').click()
  await page.waitForTimeout(150)
  checks.variantMobileInteraction =
    (await page.locator('[data-testid="selected-variants"]').innerText()).includes('SS316L')

  record('th-mobile', {
    url,
    screenshot: 'docs/evidence/pdp-th-mobile.png',
    overflow,
    checks,
    errors,
  })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 4. en + API + search integration
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors

  const apiRes = await page.request.get(`${baseURL}/api/search?locale=zh&q=PX-200`)
  const apiJson = await apiRes.json().catch(() => null)
  const firstItem = apiJson?.items?.[0]
  const productsApi = await page.request.get(
    `${baseURL}/api/products?where[model][equals]=PX-200&locale=ar&depth=0`,
  )
  const productsJson = await productsApi.json().catch(() => null)
  const arItem = productsJson?.docs?.[0]

  const enUrl = `${baseURL}/en/products/oem-kit-custom-oem-odm-tooling-kit`
  const res = await page.goto(enUrl, { waitUntil: 'networkidle' })
  await page.waitForTimeout(250)
  const enTitle = await page.locator('[data-testid="product-title"]').innerText()
  const enLead = await page.locator('[data-testid="product-lead-time"]').innerText()
  const enPanel = await page.locator('[data-testid="product-purchase-panel"]').innerText()
  const enHtml = await page.evaluate(() => document.documentElement.lang)

  // Search result card -> product detail link
  const searchRes = await page.goto(`${baseURL}/zh/search?q=PX-200`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(350)
  const detailLink = page.locator('[data-testid="search-result-details-2"]')
  const detailHref = await detailLink.getAttribute('href')
  const searchCountText = await page.locator('body').innerText()
  await detailLink.click()
  await page.waitForURL('**/zh/products/px-200-industrial-centrifugal-pump')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(250)
  const afterSearchTitle = await page.locator('[data-testid="product-title"]').innerText()

  // Astryx lab -> PDP button
  await page.goto(`${baseURL}/zh/astryx-lab`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(250)
  const labLink = page.locator('[data-testid="view-product-details"]')
  const labHref = await labLink.getAttribute('href')
  await labLink.click()
  await page.waitForURL('**/zh/products/lab-01-astryx-payload-starter-kit')
  const labUrl = new URL(page.url()).pathname
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(250)
  const labPdpTitle = await page.locator('[data-testid="product-title"]').innerText()
  const labPanelText = await page.locator('[data-testid="product-purchase-panel"]').innerText()

  const checks = {
    apiSearchStatus: apiRes.status() === 200,
    apiSearchSlug: firstItem?.slug === 'px-200-industrial-centrifugal-pump',
    apiSearchHref: firstItem?.href === '/zh/products/px-200-industrial-centrifugal-pump',
    productsApiStatus: productsApi.status() === 200,
    productsApiLocalized: Boolean(
      arItem &&
        arItem.leadTime?.includes('يومًا') &&
        String(arItem.specs).includes('الطراز') &&
        String(arItem.specs).includes('المادة') &&
        arItem.priceMin === 120 &&
        arItem.priceMax === 430 &&
        arItem.moq === 4 &&
        arItem.soldCount === 4 &&
        arItem.slug === 'px-200-industrial-centrifugal-pump',
    ),
    enStatus200: res?.status() === 200,
    enLang: enHtml === 'en',
    enTitle: enTitle.includes('OEM-KIT'),
    enLeadTime: enLead.includes('20–35 days'),
    enPanel: enPanel.includes('Minimum order quantity') && enPanel.includes('Request a quote'),
    searchStatus200: searchRes?.status() === 200,
    searchResultDetailsHref: detailHref === '/zh/products/px-200-industrial-centrifugal-pump',
    searchResultHasProduct: searchCountText.includes('PX-200 工业离心泵'),
    searchToPdp: afterSearchTitle.includes('PX-200 工业离心泵'),
    labDetailButton: labHref === '/zh/products/lab-01-astryx-payload-starter-kit',
    labToPdp: labPdpTitle.includes('Astryx') && labUrl === '/zh/products/lab-01-astryx-payload-starter-kit',
    labPdpPanel: labPanelText.includes('Starter') && labPanelText.includes('$39') && labPanelText.includes('$59'),
    noOverflow: await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  }

  record('en-api-search-lab', {
    enUrl,
    checks,
    errors,
  })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 5. Example product ART-01 using ./demo-images assets
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors
  const exampleSlug = 'custom-anime-character-illustration-pack'
  const url = `${baseURL}/zh/products/${exampleSlug}`

  const apiRes = await page.request.get(
    `${baseURL}/api/products?where[model][equals]=ART-01&depth=1&locale=zh&limit=1`,
  )
  const apiJson = await apiRes.json().catch(() => null)
  const art = apiJson?.docs?.[0]
  const mainUrl = art && typeof art.image === 'object' ? art.image?.url ?? '' : ''
  const galleryUrls = Array.isArray(art?.gallery)
    ? art.gallery.map((entry) => (entry && typeof entry === 'object' ? entry.url ?? '' : ''))
    : []
  const decodeAll = (items) => items.map((value) => decodeURIComponent(value))

  const res = await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(350)

  const thumbCount = await page.locator('[data-testid^="gallery-thumb-"]').count()
  const mainSrc = await page.locator('[data-testid="gallery-main-image"]').getAttribute('src')
  const imgSrcs = await page.locator('[data-testid^="gallery-thumb-"] img').evaluateAll((els) =>
    els.map((el) => el.getAttribute('src') || ''),
  )
  const priceText = (await page.locator('[data-testid="product-price"]').innerText()).replace(/\s+/g, ' ')
  const moqText = await page.locator('[data-testid="product-moq"]').innerText()
  const panelText = await page.locator('[data-testid="product-purchase-panel"]').innerText()
  const specRows = await page.locator('[data-testid="specs-table"] tbody tr').count()
  const specsText = await page.locator('[data-testid="specs-table"]').innerText()
  const customizationRows = await page.locator('[data-testid="customization-options"] > div').count()
  const customizationText = await page.locator('[data-testid="customization-options"]').innerText()

  await page.locator('[data-testid="gallery-thumb-1"]').click()
  await page.waitForTimeout(150)
  const afterThumbSrc = await page.locator('[data-testid="gallery-main-image"]').getAttribute('src')
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(evidenceDir, 'pdp-zh-example-art.png'), fullPage: true })

  const checks = {
    apiStatus: apiRes.status() === 200,
    apiModel: art?.model === 'ART-01',
    apiSlug: art?.slug === exampleSlug,
    apiPricing: art?.priceMin === 180 && art?.priceMax === 680 && art?.moq === 1 && art?.soldCount === 24,
    apiMainImageFromImageDir: decodeURIComponent(mainUrl).includes('HXjHKVoaMAAecPk'),
    apiGalleryFromImageDir:
      galleryUrls.length === 3 &&
      decodeAll(galleryUrls).some((u) => u.includes('HXjIv-WaUAAXYuz')) &&
      decodeAll(galleryUrls).some((u) => u.includes('HXjIv-YbwAAazzf')) &&
      decodeAll(galleryUrls).some((u) => u.includes('HXjIv8Da4AAk24x')),
    status200: res?.status() === 200,
    title: (await page.locator('[data-testid="product-title"]').innerText()).includes('定制二次元角色插画套装'),
    galleryHasFourUniqueImages:
      thumbCount === 4 &&
      thumbCount === 1 + galleryUrls.length &&
      new Set([mainSrc, ...imgSrcs]).size === 4,
    mainImageMatchesPayload: Boolean(mainSrc && decodeURIComponent(mainSrc).includes('HXjHKVoaMAAecPk')),
    thumbChangesMainImage: Boolean(afterThumbSrc && afterThumbSrc !== mainSrc),
    price: priceText.includes('$180') && priceText.includes('$680'),
    moq: moqText.includes('1') && moqText.includes('最小起订量'),
    sold: panelText.includes('已售 24 件'),
    variants: (await page.locator('[data-testid^="variant-group-"]').count()) === 3,
    specs:
      specRows === 6 &&
      specsText.includes('套装内容') &&
      specsText.includes('1 张主视觉 + 3 张配套插画') &&
      specsText.includes('分层 PSD') &&
      specsText.includes('含 2 轮修改'),
    customizations:
      customizationRows === 3 &&
      customizationText.includes('追加角色') &&
      customizationText.includes('+$120') &&
      customizationText.includes('分层源文件') &&
      customizationText.includes('加急交付'),
    relatedCount: (await page.locator('[data-testid^="related-product-"]').count()) === 3,
    noOverflow: await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  }

  record('example-art-product', {
    url,
    screenshot: 'docs/evidence/pdp-zh-example-art.png',
    observed: {
      artId: art?.id ?? null,
      mainImage: mainUrl,
      galleryImages: galleryUrls,
      decodeMain: decodeURIComponent(mainUrl),
    },
    checks,
    errors,
  })
  await errors.context.close()
}

await browser.close()
report.pass = !failed
report.failed = Object.entries(report.flows)
  .filter(([, flow]) => !flow.pass)
  .map(([name]) => name)
await fs.writeFile(path.join(evidenceDir, 'verify-pdp.json'), JSON.stringify(report, null, 2))
console.log(`\nOverall: ${report.pass ? 'PASS' : 'FAIL'} (${report.failed.join(', ') || 'no failures'})`)
process.exit(report.pass ? 0 : 1)
