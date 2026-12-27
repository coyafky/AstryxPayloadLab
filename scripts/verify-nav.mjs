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
  page.on('requestfailed', (req) =>
    failedRequests.push(`${req.method()} ${req.url()} :: ${req.failure()?.errorText}`),
  )
  return { context, page, consoleErrors, pageErrors, failedRequests }
}

function noErrors(errors) {
  return {
    noConsoleErrors: errors.consoleErrors.length === 0,
    noPageErrors: errors.pageErrors.length === 0,
    noFailedRequests: errors.failedRequests.length === 0,
  }
}

const panelFor = (page, label) => page.locator(`[role="group"][aria-label="${label}"]`)

// ---------------------------------------------------------------------------
// 1. zh desktop: hover + click mega menus, featured link, RFQ CTA
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/zh/nav-lab`, { waitUntil: 'networkidle' })
  const nav = page.locator('[data-testid="site-topnav"]')
  const triggers = page.locator('[data-testid^="mega-trigger-"]')
  const triggerLabels = await triggers.allInnerTexts()
  const triggerBoxes = []
  for (let i = 0; i < (await triggers.count()); i++) triggerBoxes.push(await triggers.nth(i).boundingBox())
  const navVisible = await nav.isVisible()
  const templateHeaderPost = await page.getByRole('link', { name: 'Posts', exact: true }).count()
  const footerText = await page.locator('footer').innerText()

  // Hover opens the Products mega menu
  const productsPanel = panelFor(page, '产品分类')
  const beforeHover = await productsPanel.isVisible()
  await page.locator('[data-testid="mega-trigger-products"]').hover()
  await page.waitForTimeout(450)
  const afterHover = await productsPanel.isVisible()
  const productsBox = await productsPanel.boundingBox()
  const productsItems = await productsPanel.locator('a[href^="#products"]').count()
  const productsText = await productsPanel.innerText()
  const featuredLab = productsPanel.locator('a[href="/zh/astryx-lab"]')
  const featuredLabHref = await featuredLab.first().getAttribute('href')
  const viewport = page.viewportSize()
  const panelInsideViewport =
    productsBox !== null &&
    productsBox.x >= 0 &&
    productsBox.y >= 0 &&
    productsBox.x + productsBox.width <= viewport.width + 1 &&
    productsBox.y + productsBox.height <= viewport.height + 1
  await page.screenshot({ path: path.join(evidenceDir, 'nav-zh-desktop-mega-products.png') })
  const afterHoverScroll = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  const closedByEscape = !(await productsPanel.isVisible())

  // Click opens Factory mega menu
  const factoryPanel = panelFor(page, '工厂实力')
  await page.locator('[data-testid="mega-trigger-factory"]').click()
  await page.waitForTimeout(350)
  const factoryVisible = await factoryPanel.isVisible()
  const factoryText = await factoryPanel.innerText()
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)

  // Resources mega menu + featured RFQ link navigates
  const resourcesPanel = panelFor(page, '资源中心')
  await page.locator('[data-testid="mega-trigger-resources"]').click()
  await page.waitForTimeout(350)
  const resourcesVisible = await resourcesPanel.isVisible()
  const resourcesText = await resourcesPanel.innerText()
  await page.screenshot({ path: path.join(evidenceDir, 'nav-zh-desktop-mega-resources.png') })
  const rfqFeatured = resourcesPanel.locator('a[href="/zh/rfq"]').last()
  await Promise.all([
    page.waitForURL('**/zh/rfq'),
    rfqFeatured.click(),
  ])
  await page.waitForLoadState('networkidle')
  const rfqTopNav = await page.locator('[data-testid="site-topnav"]').isVisible()
  const rfqHeading = (await page.locator('h1').first().innerText()).trim()

  // Back to nav-lab: Products featured link -> lab page keeps top nav
  await page.goto(`${baseURL}/zh/nav-lab`, { waitUntil: 'networkidle' })
  await page.locator('[data-testid="mega-trigger-products"]').click()
  await page.waitForTimeout(350)
  await Promise.all([
    page.waitForURL('**/zh/astryx-lab'),
    panelFor(page, '产品分类').locator('a[href="/zh/astryx-lab"]').first().click(),
  ])
  await page.waitForLoadState('networkidle')
  const labTopNav = await page.locator('[data-testid="site-topnav"]').isVisible()
  const labRequestQuote = await page.locator('[data-testid="request-quote"]').isVisible()
  const labTemplatePost = await page.getByRole('link', { name: 'Posts', exact: true }).count()

  // RFQ CTA href
  const rfqCtaHref = await page.locator('[data-testid="nav-rfq-cta"]').getAttribute('href')
  const zhTriggerFlag = await page
    .locator('[data-testid="language-menu"] button img')
    .evaluate((img) => ({
      src: img.getAttribute('src'),
      loaded: img.complete && img.naturalWidth > 0,
      alt: img.getAttribute('alt'),
      ariaHidden: img.getAttribute('aria-hidden'),
    }))

  const checks = {
    status200: res?.status() === 200,
    htmlLangZh: (await page.evaluate(() => document.documentElement.lang)) === 'zh',
    topNavVisible: navVisible,
    threeMegaMenus: (await triggers.count()) === 3,
    triggerLabels: JSON.stringify(triggerLabels.map((s) => s.trim())) === JSON.stringify(['产品分类', '工厂实力', '资源中心']),
    triggersInsideViewport: triggerBoxes.every((b) => b && b.x >= 0 && b.x + b.width <= 1280),
    noTemplateHeaderOnShell: templateHeaderPost === 0,
    footerPresent: footerText.includes('Meridian') && footerText.includes('外部渠道'),
    hoverOpened: !beforeHover && afterHover,
    productsPanelInsideViewport: panelInsideViewport,
    productsHasFourItems: productsItems === 4,
    productsItemsVisible: ['工业泵', '阀门与管件', '电机与驱动器', 'OEM / ODM 定制'].every((s) => productsText.includes(s)),
    productsFeaturedHref: featuredLabHref === '/zh/astryx-lab',
    productsFeaturedCardShown: productsText.includes('产品目录') && productsText.includes('查看实验产品页'),
    closedByEscape,
    factoryPanelVisible: factoryVisible && ['生产基地', '质量与合规', '检验与测试', '研发与模具'].every((s) => factoryText.includes(s)),
    factoryFeaturedShown: factoryText.includes('支持验厂'),
    resourcesPanelVisible: resourcesVisible && ['物流与贸易条款', '客户案例', '常见问题', '提交询盘'].every((s) => resourcesText.includes(s)),
    resourcesFeaturedShown: resourcesText.includes('需要快速报价？') && resourcesText.includes('开始询盘'),
    featuredNavigatesToRfq: rfqTopNav && rfqHeading === '告诉我们你的需求',
    featuredNavigatesToLab: labTopNav && labRequestQuote && labTemplatePost === 0,
    rfqCtaHref: rfqCtaHref === '/zh/rfq',
    triggerFlagShown: zhTriggerFlag.src === '/flags/cn.svg' && zhTriggerFlag.loaded && zhTriggerFlag.alt === '' && zhTriggerFlag.ariaHidden === 'true',
    noOverflowWithPanel: afterHoverScroll.doc <= afterHoverScroll.viewport && afterHoverScroll.body <= afterHoverScroll.viewport,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['zh-desktop'] = {
    pass,
    checks,
    observed: {
      triggerLabels: triggerLabels.map((s) => s.trim()),
      productsPanel: productsBox,
      rfqHeading,
      rfqCtaHref,
      zhTriggerFlag,
    },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 2. ar desktop: RTL mega menu + language dropdown -> English
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/ar/nav-lab`, { waitUntil: 'networkidle' })
  const triggers = page.locator('[data-testid^="mega-trigger-"]')
  const labels = (await triggers.allInnerTexts()).map((s) => s.trim())
  const html = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
    computedDir: getComputedStyle(document.documentElement).direction,
  }))
  const panel = panelFor(page, 'المنتجات')
  await page.locator('[data-testid="mega-trigger-products"]').click()
  await page.waitForTimeout(400)
  const panelVisible = await panel.isVisible()
  const panelBox = await panel.boundingBox()
  const panelText = await panel.innerText()
  const noOverflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  const panelInViewport =
    panelBox !== null &&
    panelBox.x >= 0 &&
    panelBox.x + panelBox.width <= 1280.5 &&
    panelBox.y >= 0 &&
    panelBox.y + panelBox.height <= 900.5
  await page.screenshot({ path: path.join(evidenceDir, 'nav-ar-desktop-mega.png') })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)

  // Language dropdown
  await page.locator('[data-testid="language-menu"] button').click()
  await page.waitForTimeout(350)
  const menu = page.locator('[role="menu"]')
  const menuVisible = await menu.isVisible()
  const menuItems = await menu.locator('a').evaluateAll((els) =>
    els.map((el) => {
      const img = el.querySelector('img')
      return {
        text: el.innerText.trim(),
        href: el.getAttribute('href'),
        ariaCurrent: el.getAttribute('aria-current'),
        flagSrc: img?.getAttribute('src') ?? null,
        flagLoaded: Boolean(img?.complete && img.naturalWidth > 0),
        flagAlt: img?.getAttribute('alt') ?? null,
        flagAriaHidden: img?.getAttribute('aria-hidden') ?? null,
      }
    }),
  )
  const arTriggerFlag = await page.locator('[data-testid="language-menu"] button img').evaluate((img) => ({
    src: img.getAttribute('src'),
    loaded: img.complete && img.naturalWidth > 0,
    alt: img.getAttribute('alt'),
    ariaHidden: img.getAttribute('aria-hidden'),
  }))
  await page.screenshot({ path: path.join(evidenceDir, 'nav-ar-language-menu.png') })
  const enLink = menu.locator('a[href="/en/nav-lab"]')
  const enLinkPresent = (await enLink.count()) === 1
  let navigatedToEnglish = false
  if (enLinkPresent) {
    await page.evaluate(() => {
      window.__navMarker = 'before-language-switch'
    })
    await Promise.all([page.waitForURL('**/en/nav-lab'), enLink.click()])
    await page.waitForLoadState('networkidle')
    const markerAfter = await page.evaluate(() => window.__navMarker ?? null)
    const afterHtml = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      wrapper: (() => {
        const el = document.querySelector('div[lang]')
        return el ? { lang: el.getAttribute('lang'), dir: el.getAttribute('dir') } : null
      })(),
    }))
    navigatedToEnglish =
      markerAfter === null &&
      afterHtml.lang === 'en' &&
      afterHtml.dir === 'ltr' &&
      afterHtml.wrapper?.lang === 'en' &&
      afterHtml.wrapper?.dir === 'ltr'
  }

  const checks = {
    status200: res?.status() === 200,
    htmlLangAr: html.lang === 'ar',
    htmlDirRtl: html.dir === 'rtl' && html.computedDir === 'rtl',
    threeMegaMenus: (await triggers.count()) === 3,
    labelsAr: JSON.stringify(labels) === JSON.stringify(['المنتجات', 'قوة المصنع', 'الموارد']),
    panelVisible,
    panelInViewport,
    panelItemsAr: ['المضخات الصناعية', 'الصمامات والتوصيلات', 'المحركات ومشغلات الحركة', 'تصنيع OEM / ODM مخصص'].every((s) => panelText.includes(s)),
    panelFeaturedCardAr: panelText.includes('كتالوج المنتجات'),
    languageDropdownVisible: menuVisible,
    triggerFlagAr: arTriggerFlag.src === '/flags/sa.svg' && arTriggerFlag.loaded && arTriggerFlag.alt === '' && arTriggerFlag.ariaHidden === 'true',
    languageMenuFourLinks:
      menuItems.length === 4 &&
      menuItems.every((x) => /^\/(en|zh|th|ar)\/nav-lab$/.test(x.href)) &&
      menuItems.some((x) => x.text.startsWith('English')),
    languageMenuFlags:
      menuItems.every((x) => x.flagLoaded && x.flagAlt === '' && x.flagAriaHidden === 'true') &&
      JSON.stringify(menuItems.map((x) => x.flagSrc)) ===
        JSON.stringify(['/flags/gb.svg', '/flags/cn.svg', '/flags/th.svg', '/flags/sa.svg']),
    activeLocaleMarked: menuItems.filter((x) => x.ariaCurrent === 'true').length === 1 && menuItems[3].ariaCurrent === 'true',
    languageNavigatesToEnglish: navigatedToEnglish,
    noOverflow: noOverflow.doc <= noOverflow.viewport && noOverflow.body <= noOverflow.viewport,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['ar-desktop'] = {
    pass,
    checks,
    observed: { labels, panelBox, menuItems, arTriggerFlag },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 3. th desktop smoke: labels + mega menu + overflow
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/th/nav-lab`, { waitUntil: 'networkidle' })
  const triggers = page.locator('[data-testid^="mega-trigger-"]')
  const labels = (await triggers.allInnerTexts()).map((s) => s.trim())
  await page.locator('[data-testid="mega-trigger-resources"]').click()
  await page.waitForTimeout(350)
  const panel = panelFor(page, 'แหล่งข้อมูล')
  const panelVisible = await panel.isVisible()
  const panelBox = await panel.boundingBox()
  await page.screenshot({ path: path.join(evidenceDir, 'nav-th-desktop-mega.png') })
  const noOverflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  const checks = {
    status200: res?.status() === 200,
    threeMegaMenus: (await triggers.count()) === 3,
    labelsTh: JSON.stringify(labels) === JSON.stringify(['ผลิตภัณฑ์', 'ศักยภาพโรงงาน', 'แหล่งข้อมูล']),
    panelVisible,
    panelInsideViewport: panelBox !== null && panelBox.x >= 0 && panelBox.x + panelBox.width <= 1280.5,
    noOverflow: noOverflow.doc <= noOverflow.viewport && noOverflow.body <= noOverflow.viewport,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['th-desktop'] = {
    pass,
    checks,
    observed: { labels, panelBox },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 4. zh mobile: hamburger -> MobileNav drawer -> expand mega -> featured link
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 390, height: 844 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/zh/nav-lab`, { waitUntil: 'networkidle' })
  const toggle = page.locator('[data-testid="mobile-nav-toggle"]')
  const toggleVisible = await toggle.isVisible()
  const desktopOnlyTriggers = await page.locator('[data-testid^="mega-trigger-"]').count()
  const rfqCtaVisible = await page.locator('[data-testid="nav-rfq-cta"]').isVisible().catch(() => false)
  const languageVisible = await page.locator('[data-testid="language-menu"] button').isVisible()
  const mobileTriggerFlagSrc = await page.locator('[data-testid="language-menu"] button img').getAttribute('src')
  const navBox = await page.locator('[data-testid="site-topnav"]').boundingBox()
  const initialNoOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  await page.screenshot({ path: path.join(evidenceDir, 'nav-zh-mobile-bar.png') })

  await toggle.click()
  await page.waitForSelector('dialog[open]', { timeout: 5000 })
  await page.waitForTimeout(300)
  const dialog = page.locator('dialog[open]')
  const dialogVisible = await dialog.isVisible()
  const drawer = dialog.locator('.astryx-mobile-nav-drawer')
  const drawerBox = await drawer.boundingBox()
  const drawerTriggers = dialog.locator('[data-testid^="mega-trigger-"]')
  const drawerLabels = (await drawerTriggers.allInnerTexts()).map((s) => s.trim())
  const collapsedInitially = (
    await dialog.locator('[data-testid^="mega-trigger-"]').evaluateAll((els) =>
      els.map((el) => el.getAttribute('aria-expanded')),
    )
  ).every((value) => value === 'false')
  await page.screenshot({ path: path.join(evidenceDir, 'nav-zh-mobile-drawer.png') })

  const productsTrigger = dialog.locator('[data-testid="mega-trigger-products"]')
  await productsTrigger.click()
  await page.waitForTimeout(350)
  const expanded = (await productsTrigger.getAttribute('aria-expanded')) === 'true'
  const productItemsVisible = await dialog.locator('a[href^="#products"]').first().isVisible()
  const featuredLabLink = dialog.locator('a[href="/zh/astryx-lab"]').first()
  const featuredLabVisible = await featuredLabLink.isVisible()
  const dialogText = await dialog.innerText()
  await page.screenshot({ path: path.join(evidenceDir, 'nav-zh-mobile-drawer-products.png') })
  const overflowWithDrawer = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))

  // Escape closes the drawer
  await page.keyboard.press('Escape')
  await page.waitForTimeout(450)
  const closedByEscape = (await page.locator('dialog[open]').count()) === 0

  // Reopen and navigate through featured link
  await toggle.click()
  await page.waitForSelector('dialog[open]', { timeout: 5000 })
  await page.waitForTimeout(250)
  const d2 = page.locator('dialog[open]')
  const prod2 = d2.locator('[data-testid="mega-trigger-products"]')
  if ((await prod2.getAttribute('aria-expanded')) !== 'true') {
    await prod2.click()
    await page.waitForTimeout(300)
  }
  await Promise.all([
    page.waitForURL('**/zh/astryx-lab'),
    d2.locator('a[href="/zh/astryx-lab"]').first().click(),
  ])
  await page.waitForLoadState('networkidle')
  const labTopNav = await page.locator('[data-testid="site-topnav"]').isVisible()
  const labToggleVisible = await page.locator('[data-testid="mobile-nav-toggle"]').isVisible()
  const openDialogsAfterNav = await page.locator('dialog[open]').count()

  const checks = {
    status200: res?.status() === 200,
    toggleVisible,
    megaItemsHiddenInMobileBar: desktopOnlyTriggers === 0,
    quoteCtaHiddenOnMobile: !rfqCtaVisible,
    languageMenuVisible: languageVisible,
    languageTriggerFlag: mobileTriggerFlagSrc === '/flags/cn.svg',
    topNavFitsMobile: navBox !== null && navBox.width <= 390 && initialNoOverflow,
    drawerVisible: dialogVisible,
    drawerWidth320AlignedEnd: drawerBox !== null && Math.round(drawerBox.width) === 320 && Math.round(drawerBox.x) === 70,
    drawerHasThreeMegaMenus: JSON.stringify(drawerLabels) === JSON.stringify(['产品分类', '工厂实力', '资源中心']),
    drawerMegaCollapsedInitially: collapsedInitially,
    megaExpandsInline: expanded,
    productsItemsVisible: productItemsVisible,
    featuredCardVisible: featuredLabVisible && dialogText.includes('产品目录'),
    noOverflowWithDrawer: overflowWithDrawer.doc <= overflowWithDrawer.viewport && overflowWithDrawer.body <= overflowWithDrawer.viewport,
    closedByEscape,
    drawerLinkNavigatesToLab: labTopNav && labToggleVisible && openDialogsAfterNav === 0,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['zh-mobile'] = {
    pass,
    checks,
    observed: { navBox, drawerBox, drawerLabels, overflowWithDrawer },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 5. ar mobile: RTL drawer from left (inline-end), expand Resources -> RFQ
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 390, height: 844 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/ar/nav-lab`, { waitUntil: 'networkidle' })
  const html = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
  }))
  const navVisible = await page.locator('[data-testid="site-topnav"]').isVisible()
  const noOverflowClosed = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  const toggle = page.locator('[data-testid="mobile-nav-toggle"]')
  const toggleBox = await toggle.boundingBox()
  const arMobileTriggerFlagSrc = await page.locator('[data-testid="language-menu"] button img').getAttribute('src')
  await page.screenshot({ path: path.join(evidenceDir, 'nav-ar-mobile-bar.png') })
  await toggle.click()
  await page.waitForSelector('dialog[open]', { timeout: 5000 })
  await page.waitForTimeout(300)
  const dialog = page.locator('dialog[open]')
  const drawer = dialog.locator('.astryx-mobile-nav-drawer')
  const drawerBox = await drawer.boundingBox()
  const drawerTriggers = dialog.locator('[data-testid^="mega-trigger-"]')
  const drawerLabels = (await drawerTriggers.allInnerTexts()).map((s) => s.trim())
  // close button is the first button in drawer header
  const closeBtn = dialog.locator('button').first()
  const closeBtnLabel = await closeBtn.getAttribute('aria-label')
  await page.screenshot({ path: path.join(evidenceDir, 'nav-ar-mobile-drawer.png') })

  const resourcesTrigger = dialog.locator('[data-testid="mega-trigger-resources"]')
  await resourcesTrigger.click()
  await page.waitForTimeout(350)
  const expanded = (await resourcesTrigger.getAttribute('aria-expanded')) === 'true'
  const rfqLink = dialog.locator('a[href="/ar/rfq"]').first()
  const rfqLinkVisible = await rfqLink.isVisible()
  const dialogText = await dialog.innerText()
  await page.screenshot({ path: path.join(evidenceDir, 'nav-ar-mobile-drawer-resources.png') })
  await Promise.all([page.waitForURL('**/ar/rfq'), rfqLink.click()])
  await page.waitForLoadState('networkidle')
  const rfqTopNav = await page.locator('[data-testid="site-topnav"]').isVisible()
  const rfqHeading = (await page.locator('h1').first().innerText()).trim()
  const rfqNoOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)

  // Close button test on a fresh nav-lab page
  await page.goto(`${baseURL}/ar/nav-lab`, { waitUntil: 'networkidle' })
  await page.locator('[data-testid="mobile-nav-toggle"]').click()
  await page.waitForSelector('dialog[open]', { timeout: 5000 })
  await page.waitForTimeout(250)
  await page.locator('dialog[open]').locator('button').first().click()
  await page.waitForTimeout(450)
  const closedByButton = (await page.locator('dialog[open]').count()) === 0

  const checks = {
    status200: res?.status() === 200,
    htmlLangArRtl: html.lang === 'ar' && html.dir === 'rtl',
    navVisible,
    arMobileFlag: arMobileTriggerFlagSrc === '/flags/sa.svg',
    noOverflowClosed,
    toggleNearStartEdge: toggleBox !== null && toggleBox.x < 60,
    drawerWidth320AlignedStart: drawerBox !== null && Math.round(drawerBox.width) === 320 && Math.round(drawerBox.x) === 0,
    drawerHasThreeMegaMenus: JSON.stringify(drawerLabels) === JSON.stringify(['المنتجات', 'قوة المصنع', 'الموارد']),
    closeButtonPresent: Boolean(closeBtnLabel),
    megaExpandsInline: expanded,
    rfqLinkVisible: rfqLinkVisible && dialogText.includes('اطلب عرض سعر'),
    drawerLinkNavigatesToRfq: rfqTopNav && rfqHeading === 'أخبرنا بمتطلباتك' && rfqNoOverflow,
    closedByButton,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['ar-mobile'] = {
    pass,
    checks,
    observed: { drawerBox, drawerLabels, closeBtnLabel, rfqHeading, toggleBox },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 6. Shell scoping: template home still uses Payload Header; shell pages use TopNav
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors
  const homeRes = await page.goto(`${baseURL}/en`, { waitUntil: 'networkidle' })
  const homeTopNav = await page.locator('[data-testid="site-topnav"]').count()
  const homeHasPosts = await page.getByRole('link', { name: 'Posts', exact: true }).count()
  const labRes = await page.goto(`${baseURL}/en/astryx-lab`, { waitUntil: 'networkidle' })
  const labTopNav = await page.locator('[data-testid="site-topnav"]').isVisible()
  const rfqRes = await page.goto(`${baseURL}/en/rfq`, { waitUntil: 'networkidle' })
  const rfqTopNav = await page.locator('[data-testid="site-topnav"]').isVisible()
  const navRes = await page.goto(`${baseURL}/zh/nav-lab`, { waitUntil: 'networkidle' })
  const checks = {
    home200: homeRes?.status() === 200,
    homeUsesTemplateHeader: homeTopNav === 0 && homeHasPosts > 0,
    lab200: labRes?.status() === 200,
    labUsesTopNav: labTopNav,
    rfq200: rfqRes?.status() === 200,
    rfqUsesTopNav: rfqTopNav,
    navLab200: navRes?.status() === 200,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['shell-scoping'] = {
    pass,
    checks,
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

await browser.close()
await fs.writeFile(path.join(evidenceDir, 'verify-nav.json'), JSON.stringify(report, null, 2))
const summary = Object.fromEntries(
  Object.entries(report.flows).map(([k, v]) => [k, { pass: v.pass, checks: v.checks }]),
)
console.log(JSON.stringify(summary, null, 2))
process.exit(failed ? 1 : 0)
