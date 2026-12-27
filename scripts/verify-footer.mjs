import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'

const baseURL = process.env.BASE_URL || 'http://localhost:3000'
const evidenceDir = path.resolve('docs/evidence')
await fs.mkdir(evidenceDir, { recursive: true })

const report = { baseURL, checkedAt: new Date().toISOString(), flows: {} }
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

async function columnBoxes(page) {
  const brand = await page.locator('[data-testid="footer-brand-column"]').boundingBox()
  const links = await page.locator('[data-testid="footer-links-column"]').boundingBox()
  const external = await page.locator('[data-testid="footer-external-column"]').boundingBox()
  return { brand, links, external }
}

function columnsAligned(a, b, tolerance = 3) {
  return a !== null && b !== null && Math.abs(a.y - b.y) <= tolerance
}

// ---------------------------------------------------------------------------
// 1. zh desktop: three-column structure, content, external link safety, CTA
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/zh/nav-lab`, { waitUntil: 'networkidle' })
  const footer = page.locator('[data-testid="site-footer"]')
  await footer.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  const footerText = await footer.innerText()
  const cols = await columnBoxes(page)
  const brandText = await page.locator('[data-testid="footer-brand-column"]').innerText()
  const linksText = await page.locator('[data-testid="footer-links-column"]').innerText()
  const externalText = await page.locator('[data-testid="footer-external-column"]').innerText()

  const badgeTexts = await page
    .locator('[data-testid="footer-certifications"]')
    .locator('*')
    .evaluateAll((els) => els.map((e) => e.textContent?.trim()).filter((t) => t && ['ISO 9001', 'CE', 'RoHS'].includes(t)))
  const badges = await page.locator('[data-testid="footer-certifications"]').innerText()
  const footerLogoHref = await page.locator('[data-testid="footer-brand-column"] a[aria-label="Meridian"]').getAttribute('href')
  const footerLogoBox = await page.locator('[data-testid="footer-brand-column"] a[aria-label="Meridian"] span').first().boundingBox()
  const contactRows = await page
    .locator('[data-testid^="footer-contact-"]')
    .evaluateAll((els) =>
      els.map((el) => {
        const svg = el.querySelector('svg')
        const r = svg?.getBoundingClientRect()
        return {
          testid: el.getAttribute('data-testid'),
          text: el.innerText.replace(/\s+/g, ' ').trim(),
          hasIcon: Boolean(svg) && svg?.getAttribute('aria-hidden') === 'true',
          iconSize: r ? { width: Math.round(r.width), height: Math.round(r.height) } : null,
        }
      }),
    )
  const emailHref = await page.locator('[data-testid="footer-brand-column"] a[href^="mailto:"]').getAttribute('href')
  const telHref = await page.locator('[data-testid="footer-brand-column"] a[href^="tel:"]').getAttribute('href')

  const groups = page.locator('[data-testid^="footer-group-"]')
  const groupCount = await groups.count()
  const groupLinks = page.locator('[data-testid="footer-links-column"] a')
  const groupLinkCount = await groupLinks.count()
  const collapsiblesDesktop = await page.locator('[data-testid^="footer-collapsible-"]').count()

  const ctaRfq = page.locator('[data-testid="footer-rfq-cta"]')
  const ctaCatalog = page.locator('[data-testid="footer-catalog-cta"]')
  const ctaRfqHref = await ctaRfq.getAttribute('href')
  const ctaCatalogHref = await ctaCatalog.getAttribute('href')

  const externalLinks = page.locator('[data-testid="footer-external-links"] a')
  const externalDetails = await externalLinks.evaluateAll((els) =>
    els.map((el) => {
      const img = el.querySelector('img')
      return {
        testid: el.getAttribute('data-testid'),
        href: el.getAttribute('href'),
        target: el.getAttribute('target'),
        rel: el.getAttribute('rel'),
        ariaLabel: el.getAttribute('aria-label'),
        text: el.innerText.replace(/\s+/g, ' ').trim(),
        imgSrc: img?.getAttribute('src') ?? null,
        imgAlt: img?.getAttribute('alt') ?? null,
        imgAriaHidden: img?.getAttribute('aria-hidden') ?? null,
        imgLoaded: Boolean(img?.complete && img.naturalWidth > 0),
      }
    }),
  )
  const allExternalSafe = externalDetails.every(
    (x) =>
      x.target === '_blank' &&
      x.rel?.includes('noopener') &&
      x.rel?.includes('noreferrer') &&
      x.href?.startsWith('https://') &&
      x.imgLoaded &&
      x.imgAlt === '' &&
      x.imgAriaHidden === 'true' &&
      x.ariaLabel?.includes('在新标签页打开'),
  )
  const externalPlatforms = externalDetails.map((x) => x.text.split(' ')[0])
  const externalHrefsUnique = new Set(externalDetails.map((x) => x.href)).size === 5
  const externalDescriptionsPresent = ['公司动态与行业资讯', '工厂参观与产品演示', '展会与活动', '产品亮点与幕后', '线上店铺（演示）'].every((d) =>
    externalText.includes(d),
  )

  const legalLinks = page.locator('[data-testid="footer-legal-links"] a')
  const legalDetails = await legalLinks.evaluateAll((els) =>
    els.map((el) => ({ text: el.innerText.trim(), href: el.getAttribute('href') })),
  )
  const localeIndicator = page.locator('[data-testid="footer-locale-indicator"]')
  const localeText = (await localeIndicator.innerText()).trim()
  const localeFlag = await localeIndicator.locator('img').getAttribute('src')
  const copyrightText = footerText

  const overflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  await footer.screenshot({ path: path.join(evidenceDir, 'footer-zh-desktop.png') })

  // CTA navigation
  await Promise.all([page.waitForURL('**/zh/rfq'), ctaRfq.click()])
  await page.waitForLoadState('networkidle')
  const rfqHasFooter = await page.locator('[data-testid="site-footer"]').isVisible()
  const rfqHasTopNav = await page.locator('[data-testid="site-topnav"]').isVisible()

  // Legal link navigation
  await page.goto(`${baseURL}/zh/nav-lab`, { waitUntil: 'networkidle' })
  await page.locator('[data-testid="footer-legal-links"] a[href="/zh/legal#privacy"]').click()
  await page.waitForURL('**/zh/legal#privacy')
  await page.waitForLoadState('networkidle')
  const legalHeading = (await page.locator('#privacy h2').innerText()).trim()
  const legalHasFooter = await page.locator('[data-testid="site-footer"]').isVisible()

  // Internal footer link navigation (catalog)
  await page.goto(`${baseURL}/zh/nav-lab`, { waitUntil: 'networkidle' })
  await Promise.all([
    page.waitForURL('**/zh/astryx-lab'),
    page.locator('[data-testid="footer-group-products"] a[href="/zh/astryx-lab"]').click(),
  ])
  await page.waitForLoadState('networkidle')
  const labHasFooter = await page.locator('[data-testid="site-footer"]').isVisible()
  const labHasRfqLink = await page.locator('[data-testid="request-quote"]').isVisible()

  const checks = {
    status200: res?.status() === 200,
    footerVisible: await footer.isVisible().catch(() => false) || footerText.length > 0,
    threeColumnsAligned:
      cols.brand && cols.links && cols.external &&
      cols.brand.x < cols.links.x &&
      cols.links.x < cols.external.x &&
      columnsAligned(cols.brand, cols.links) &&
      columnsAligned(cols.links, cols.external),
    brandColumnContent:
      ['Meridian', '外贸 B2B 演示站', '标准与合规', '联系外贸销售', 'sales@meridian-demo.example', '+86 574 0000 0000', '中国浙江省宁波市出口园区 88 号', '周一至周五 · 09:00–18:00（GMT+8）'].every((t) =>
        brandText.includes(t),
      ),
    footerLogoPresent: footerLogoHref === '/zh/nav-lab' && footerLogoBox !== null && footerLogoBox.width === 40 && footerLogoBox.height === 40,
    certifications: badges.includes('ISO 9001') && badges.includes('CE') && badges.includes('RoHS') && badgeTexts.length > 0,
    contactLinks: emailHref === 'mailto:sales@meridian-demo.example' && telHref === 'tel:+8657400000000',
    contactIcons:
      contactRows.length === 4 &&
      contactRows.every((r) => r.hasIcon && r.iconSize?.width === 16 && r.iconSize?.height === 16) &&
      JSON.stringify(contactRows.map((r) => r.testid)) ===
        JSON.stringify([
          'footer-contact-email',
          'footer-contact-phone',
          'footer-contact-address',
          'footer-contact-hours',
        ]) &&
      contactRows[0].text.includes('邮箱') &&
      contactRows[0].text.includes('sales@meridian-demo.example') &&
      contactRows[2].text.includes('工厂地址') &&
      contactRows[3].text.includes('工作时间'),
    linksColumnGroups: groupCount === 3 && ['产品分类', '工厂实力', '资源与支持'].every((t) => linksText.includes(t)),
    linksColumnFifteenLinks: groupLinkCount === 15,
    linksColumnNoCollapsibleOnDesktop: collapsiblesDesktop === 0,
    ctaBand:
      footerText.includes('准备好采购了吗？') &&
      footerText.includes('获取下一批订单的报价') &&
      footerText.includes('通常 1 个工作日内回复'),
    ctaNavigation: rfqHasFooter && rfqHasTopNav && legalHasFooter && labHasFooter && labHasRfqLink,
    legalLinkNavigation: legalHeading === '隐私政策',
    externalColumn:
      externalText.includes('外部渠道') &&
      externalText.includes('演示占位') &&
      externalPlatforms.join(',') === 'LinkedIn,YouTube,Facebook,Instagram,Alibaba' &&
      externalDescriptionsPresent,
    externalLinksSafe: externalDetails.length === 5 && allExternalSafe && externalHrefsUnique,
    legalLinks:
      JSON.stringify(legalDetails.map((x) => x.href)) ===
        JSON.stringify(['/zh/legal#privacy', '/zh/legal#terms', '/zh/legal#cookies', '/sitemap.xml']) &&
      legalDetails[0].text === '隐私政策' &&
      legalDetails[1].text === '使用条款' &&
      legalDetails[2].text === 'Cookie 设置',
    localeIndicator: localeText === '简体中文' && localeFlag === '/flags/cn.svg' && copyrightText.includes('这是用于 Astryx 页脚实验的虚构 B2B 外贸演示站'),
    noOverflow: overflow.doc <= overflow.viewport && overflow.body <= overflow.viewport,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['zh-desktop'] = {
    pass,
    checks,
    observed: { cols, groupLinkCount, externalDetails, legalDetails, localeText, localeFlag, footerLogoHref, footerLogoBox, contactRows },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 2. ar desktop: RTL three-column mirroring + Arabic external links
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/ar/nav-lab`, { waitUntil: 'networkidle' })
  const footer = page.locator('[data-testid="site-footer"]')
  await footer.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  const cols = await columnBoxes(page)
  const externalLinks = page.locator('[data-testid="footer-external-links"] a')
  const externalDetails = await externalLinks.evaluateAll((els) =>
    els.map((el) => ({
      target: el.getAttribute('target'),
      rel: el.getAttribute('rel'),
      ariaLabel: el.getAttribute('aria-label'),
      text: el.innerText.replace(/\s+/g, ' ').trim(),
    })),
  )
  const footerText = await footer.innerText()
  const html = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
  }))
  const overflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  await footer.screenshot({ path: path.join(evidenceDir, 'footer-ar-desktop.png') })

  const checks = {
    status200: res?.status() === 200,
    htmlArRtl: html.lang === 'ar' && html.dir === 'rtl',
    threeColumnsAlignedRtl:
      cols.brand && cols.links && cols.external &&
      cols.brand.x > cols.links.x &&
      cols.links.x > cols.external.x &&
      columnsAligned(cols.brand, cols.links) &&
      columnsAligned(cols.links, cols.external),
    rtlColumnContent:
      footerText.includes('القنوات الخارجية') &&
      footerText.includes('تواصل مع مبيعات التصدير') &&
      footerText.includes('المنتجات') &&
      footerText.includes('قوة المصنع') &&
      footerText.includes('الموارد والدعم'),
    externalArabicLinks:
      externalDetails.length === 5 &&
      externalDetails.every((x) => x.target === '_blank' && x.rel?.includes('noopener') && x.ariaLabel?.includes('يفتح في علامة تبويب جديدة')) &&
      externalDetails.some((x) => x.text.includes('أخبار الشركة وتحديثات التجارة')) &&
      externalDetails.some((x) => x.text.includes('جولات المصنع وعروض المنتجات')),
    noOverflow: overflow.doc <= overflow.viewport && overflow.body <= overflow.viewport,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['ar-desktop'] = {
    pass,
    checks,
    observed: { cols, externalDetails },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 3. th desktop smoke
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/th/nav-lab`, { waitUntil: 'networkidle' })
  const footer = page.locator('[data-testid="site-footer"]')
  await footer.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  const cols = await columnBoxes(page)
  const footerText = await footer.innerText()
  const overflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  await footer.screenshot({ path: path.join(evidenceDir, 'footer-th-desktop.png') })
  const checks = {
    status200: res?.status() === 200,
    threeColumnsAligned:
      cols.brand && cols.links && cols.external &&
      cols.brand.x < cols.links.x &&
      cols.links.x < cols.external.x &&
      columnsAligned(cols.brand, cols.links) &&
      columnsAligned(cols.links, cols.external),
    thaiContent:
      footerText.includes('พร้อมเริ่มจัดซื้อหรือยัง?') &&
      footerText.includes('ช่องทางภายนอก') &&
      footerText.includes('ทัวร์โรงงานและสาธิตผลิตภัณฑ์') &&
      footerText.includes('ติดต่อฝ่ายขายต่างประเทศ'),
    externalLinksCount: (await page.locator('[data-testid="footer-external-links"] a').count()) === 5,
    noOverflow: overflow.doc <= overflow.viewport && overflow.body <= overflow.viewport,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['th-desktop'] = {
    pass,
    checks,
    observed: { cols },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 4. zh mobile: stacked columns, Astryx Collapsible groups, external links
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 390, height: 844 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/zh/nav-lab`, { waitUntil: 'networkidle' })
  const footer = page.locator('[data-testid="site-footer"]')
  await footer.scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  const cols = await columnBoxes(page)
  const collapsibles = page.locator('[data-testid^="footer-collapsible-"]')
  const collapseCount = await collapsibles.count()
  const triggersBefore = await collapsibles.locator('button').evaluateAll((els) =>
    els.map((el) => ({ text: el.innerText.trim(), expanded: el.getAttribute('aria-expanded') })),
  )
  const externalLinks = page.locator('[data-testid="footer-external-links"] a')
  const externalCount = await externalLinks.count()
  const externalBoxes = await externalLinks.evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect()
      return { width: Math.round(r.width), left: Math.round(r.left), right: Math.round(r.right) }
    }),
  )
  const overflowClosed = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  // Expand products group
  const productsTrigger = page.locator('[data-testid="footer-collapsible-products"] button')
  await productsTrigger.click()
  await page.waitForTimeout(350)
  const expanded = (await productsTrigger.getAttribute('aria-expanded')) === 'true'
  const firstProductLink = page.locator('[data-testid="footer-collapsible-products"] a', { hasText: '工业泵' })
  const firstProductVisible = await firstProductLink.isVisible()
  const overflowExpanded = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  await footer.screenshot({ path: path.join(evidenceDir, 'footer-zh-mobile-expanded.png') })
  // collapse again for default screenshot
  await productsTrigger.click()
  await page.waitForTimeout(300)
  await footer.screenshot({ path: path.join(evidenceDir, 'footer-zh-mobile.png') })

  const checks = {
    status200: res?.status() === 200,
    stackedColumns: cols.brand && cols.links && cols.external && cols.brand.y < cols.links.y && cols.links.y < cols.external.y,
    threeCollapsibleGroups: collapseCount === 3,
    groupsCollapsedByDefault:
      JSON.stringify(triggersBefore.map((x) => x.expanded)) === JSON.stringify(['false', 'false', 'false']) &&
      JSON.stringify(triggersBefore.map((x) => x.text)) === JSON.stringify(['产品分类', '工厂实力', '资源与支持']),
    groupExpands: expanded && firstProductVisible,
    externalLinksVisible: externalCount === 5 && externalBoxes.every((b) => b.width > 100 && b.left >= 0 && b.right <= 390),
    ctaBandVisible: (await page.locator('[data-testid="footer-rfq-cta"]').isVisible()) && (await page.locator('[data-testid="footer-catalog-cta"]').isVisible()),
    noOverflowClosed: overflowClosed.doc <= overflowClosed.viewport && overflowClosed.body <= overflowClosed.viewport,
    noOverflowExpanded: overflowExpanded.doc <= overflowExpanded.viewport && overflowExpanded.body <= overflowExpanded.viewport,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['zh-mobile'] = {
    pass,
    checks,
    observed: { cols, triggersBefore, externalCount, externalBoxes, overflowClosed, overflowExpanded },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 5. ar mobile RTL
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 390, height: 844 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/ar/nav-lab`, { waitUntil: 'networkidle' })
  const footer = page.locator('[data-testid="site-footer"]')
  await footer.scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  const cols = await columnBoxes(page)
  const collapsibles = page.locator('[data-testid^="footer-collapsible-"]')
  const collapseCount = await collapsibles.count()
  const triggersBefore = await collapsibles.locator('button').evaluateAll((els) =>
    els.map((el) => ({ text: el.innerText.trim(), expanded: el.getAttribute('aria-expanded') })),
  )
  const overflowClosed = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  const factoryTrigger = page.locator('[data-testid="footer-collapsible-factory"] button')
  await factoryTrigger.click()
  await page.waitForTimeout(350)
  const expanded = (await factoryTrigger.getAttribute('aria-expanded')) === 'true'
  const factoryLinkVisible = await page.locator('[data-testid="footer-collapsible-factory"] a', { hasText: 'قاعدة التصنيع' }).isVisible()
  await footer.screenshot({ path: path.join(evidenceDir, 'footer-ar-mobile-expanded.png') })
  const overflowExpanded = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  const checks = {
    status200: res?.status() === 200,
    stackedColumns: cols.brand && cols.links && cols.external && cols.brand.y < cols.links.y && cols.links.y < cols.external.y,
    threeCollapsibleGroups:
      collapseCount === 3 &&
      JSON.stringify(triggersBefore.map((x) => x.text)) === JSON.stringify(['المنتجات', 'قوة المصنع', 'الموارد والدعم']) &&
      triggersBefore.every((x) => x.expanded === 'false'),
    groupExpands: expanded && factoryLinkVisible,
    externalLinksCount: (await page.locator('[data-testid="footer-external-links"] a').count()) === 5,
    noOverflowClosed: overflowClosed.doc <= overflowClosed.viewport && overflowClosed.body <= overflowClosed.viewport,
    noOverflowExpanded: overflowExpanded.doc <= overflowExpanded.viewport && overflowExpanded.body <= overflowExpanded.viewport,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['ar-mobile'] = {
    pass,
    checks,
    observed: { cols, triggersBefore },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 6. Legal pages + footer presence across shell pages
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors
  const legalStatuses = {}
  for (const locale of ['en', 'zh', 'th', 'ar']) {
    const res = await page.goto(`${baseURL}/${locale}/legal`, { waitUntil: 'networkidle' })
    legalStatuses[locale] = res?.status() === 200 && (await page.locator('section').count()) >= 3
  }
  const shellPages = {}
  for (const [key, url] of [
    ['navLab', `${baseURL}/zh/nav-lab`],
    ['lab', `${baseURL}/zh/astryx-lab`],
    ['rfq', `${baseURL}/zh/rfq`],
  ]) {
    const res = await page.goto(url, { waitUntil: 'networkidle' })
    shellPages[key] = res?.status() === 200 && (await page.locator('[data-testid="site-footer"]').isVisible())
  }
  const checks = {
    legalAllLocales: Object.values(legalStatuses).every(Boolean),
    shellPagesAllHaveFooter: Object.values(shellPages).every(Boolean),
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['legal-and-shell'] = {
    pass,
    checks,
    observed: { legalStatuses, shellPages },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

await browser.close()
await fs.writeFile(path.join(evidenceDir, 'verify-footer.json'), JSON.stringify(report, null, 2))
const summary = Object.fromEntries(
  Object.entries(report.flows).map(([k, v]) => [k, { pass: v.pass, checks: v.checks }]),
)
console.log(JSON.stringify(summary, null, 2))
process.exit(failed ? 1 : 0)
