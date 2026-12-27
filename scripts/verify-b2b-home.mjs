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
  return (
    errors.consoleErrors.length === 0 &&
    errors.pageErrors.length === 0 &&
    errors.failedRequests.length === 0
  )
}

async function snapshot(page) {
  return page.evaluate(() => {
    const text = (sel) => document.querySelector(sel)?.textContent?.trim() ?? null
    const hrefs = (sel) =>
      [...document.querySelectorAll(sel)].map((el) => el.getAttribute('href'))
    const style = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const cs = getComputedStyle(el)
      return { backgroundColor: cs.backgroundColor, color: cs.color }
    }
    const image = document.querySelector('[data-testid="home-hero-image"]')
    return {
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content'),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      h1: text('[data-testid="home-hero"] h1'),
      h1Color: style('[data-testid="home-hero"] h1')?.color ?? null,
      heroRfqHref: document.querySelector('[data-testid="home-hero-rfq"]')?.getAttribute('href'),
      heroProductsHref: document.querySelector('[data-testid="home-hero-products"]')?.getAttribute('href'),
      trustBadges: [...document.querySelectorAll('[data-testid="home-trust-badges"] span, [data-testid="home-trust-badges"] *')]
        .map((el) => el.textContent?.trim())
        .filter(Boolean),
      badgeCount: document.querySelectorAll('[data-testid="home-trust-badges"] [class*="Badge"], [data-testid="home-trust-badges"] span').length,
      heroImageLoaded: Boolean(image && image.complete && image.naturalWidth > 0),
      heroFeaturedHref: document.querySelector('[data-testid="home-hero-featured-card"]')?.getAttribute('href'),
      heroFeaturedText: text('[data-testid="home-hero-featured-card"]'),
      stats: [...document.querySelectorAll('[data-testid="home-stats"] p:first-child')].map((el) => el.textContent?.trim()),
      categoryCards: [...document.querySelectorAll('[data-testid^="home-category-"]')].map((el) => ({
        testId: el.getAttribute('data-testid'),
        href: el.getAttribute('href'),
        text: el.textContent?.replace(/\s+/g, ' ').trim(),
      })),
      productCards: [...document.querySelectorAll('[data-testid^="home-product-"]')].map((el) => ({
        testId: el.getAttribute('data-testid'),
        text: el.textContent?.replace(/\s+/g, ' ').trim(),
        href: el.querySelector('a')?.getAttribute('href'),
      })),
      advantageCount: document.querySelectorAll('[data-testid="home-advantages"] h3').length,
      processSteps: document.querySelectorAll('[data-testid="home-process"] ol li').length,
      applicationCount: document.querySelectorAll('[data-testid="home-applications"] li').length,
      certificationCount: document.querySelectorAll('[data-testid="home-certifications"] li').length,
      faqCount: document.querySelectorAll('[data-testid="home-faq"] [data-testid^="home-faq-item-"]').length,
      faqButtons: [...document.querySelectorAll('[data-testid="home-faq"] button')].slice(0, 5).map((btn) => ({
        expanded: btn.getAttribute('aria-expanded'),
        text: btn.textContent?.trim(),
      })),
      cta: {
        rfq: document.querySelector('[data-testid="home-cta-rfq"]')?.getAttribute('href'),
        products: document.querySelector('[data-testid="home-cta-products"]')?.getAttribute('href'),
        heading: text('[data-testid="home-cta"] h2'),
        headingStyle: style('[data-testid="home-cta"] h2'),
      },
      sectionOrder: [...document.querySelectorAll('[data-testid^="home-"], [data-testid^="home-"] h2')]
        .map((el) => el.getAttribute('data-testid'))
        .filter((value, index, list) => value && list.indexOf(value) === index),
      topNav: Boolean(document.querySelector('[data-testid="site-topnav"]')),
      footer: Boolean(document.querySelector('[data-testid="site-footer"]')),
      htmlDataTheme: document.documentElement.getAttribute('data-theme'),
      dataHrefs: hrefs('[data-testid="home-featured"] a'),
    }
  })
}

// ---------------------------------------------------------------------------
// 1. zh desktop: full homepage module check + navigation
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/zh/home-lab`, { waitUntil: 'networkidle' })
  const snap = await snapshot(page)

  await page.screenshot({ path: path.join(evidenceDir, 'home-zh-desktop.png'), fullPage: true })

  // FAQ interaction: item 0 open by default, item 1 toggles.
  const faqSecond = page.locator('[data-testid="home-faq-item-1"] button').first()
  const faqBefore = await faqSecond.getAttribute('aria-expanded')
  await faqSecond.click()
  await page.waitForTimeout(400)
  const faqAfter = await faqSecond.getAttribute('aria-expanded')
  const faqSecondVisible = await page
    .locator('[data-testid="home-faq-item-1"]')
    .getByText('发送 2D/3D 图纸或样品')
    .isVisible()
    .catch(() => false)

  // CTA navigation: browse products from hero.
  await Promise.all([
    page.waitForURL('**/zh/products'),
    page.locator('[data-testid="home-hero-products"]').click(),
  ])
  await page.waitForLoadState('networkidle')
  const catalogHref = new URL(page.url()).pathname
  const catalogCards = await page.locator('[data-testid="catalog-card"]').count()

  // Category deep link from homepage -> filtered catalog.
  await page.goto(`${baseURL}/zh/home-lab`, { waitUntil: 'networkidle' })
  await Promise.all([
    page.waitForURL('**/zh/products?category=forged-wheels'),
    page.locator('[data-testid="home-category-forged-wheels"]').click(),
  ])
  await page.waitForLoadState('networkidle')
  const deepLinkCards = await page.locator('[data-testid="catalog-card"]').count()
  const deepLinkModel = await page.locator('[data-testid="catalog-card"]').first().getAttribute('data-model')

  // Featured product link -> PDP.
  await page.goto(`${baseURL}/zh/home-lab`, { waitUntil: 'networkidle' })
  await Promise.all([
    page.waitForURL('**/zh/products/fw-19-forged-wheel'),
    page.locator('[data-testid="home-product-FW-19"] a').first().click(),
  ])
  await page.waitForLoadState('networkidle')
  const pdpTitle = await page.locator('[data-testid="product-title"]').textContent()

  // Hero RFQ CTA.
  await page.goto(`${baseURL}/zh/home-lab`, { waitUntil: 'networkidle' })
  const rfqHref = await page.locator('[data-testid="home-hero-rfq"]').getAttribute('href')

  const checks = {
    status200: res?.status() === 200,
    langZh: snap.lang === 'zh' && snap.dir === 'ltr',
    titleFromPayloadMeta: snap.title.includes('按你的规格') && snap.title.includes('Meridian'),
    descriptionPresent: Boolean(snap.description && snap.description.includes('Meridian')),
    h1Matches: snap.h1 === '按你的规格，定制轮毂与工业部件',
    heroRfqHref: snap.heroRfqHref === '/zh/rfq',
    heroProductsHref: snap.heroProductsHref === '/zh/products',
    trustBadges: ['ISO 9001', 'CE', 'RoHS', 'SGS 验厂'].every((badge) =>
      snap.trustBadges.join(' ').includes(badge),
    ),
    heroImageLoaded: snap.heroImageLoaded,
    heroFeaturedCard:
      snap.heroFeaturedHref === '/zh/products/fw-19-forged-wheel' &&
      (snap.heroFeaturedText || '').includes('FW-19'),
    stats: snap.stats.length === 4 && snap.stats.includes('16+') && snap.stats.includes('4 件'),
    categoriesFromPayload:
      snap.categoryCards.length === 2 &&
      snap.categoryCards.some((card) => card.testId === 'home-category-forged-wheels' && card.href === '/zh/products?category=forged-wheels' && card.text.includes('锻造轮毂')) &&
      snap.categoryCards.some((card) => card.testId === 'home-category-flow-formed-wheels' && card.text.includes('旋压轮毂')),
    featuredProducts: snap.productCards.length === 6 &&
      snap.productCards.some((card) => card.testId === 'home-product-FW-19' && card.text.includes('FW-19 锻造轮毂') && card.text.includes('$120 – $425')) &&
      snap.productCards.some((card) => card.testId === 'home-product-FF-18' && card.text.includes('$95 – $320')),
    advantages: snap.advantageCount === 4,
    processSteps: snap.processSteps === 4,
    applications: snap.applicationCount === 6,
    certifications: snap.certificationCount === 6,
    faq: snap.faqCount === 5 && snap.faqButtons[0]?.expanded === 'true' && faqBefore === 'false' && faqAfter === 'true' && faqSecondVisible,
    cta: snap.cta.rfq === '/zh/rfq' && snap.cta.products === '/zh/products' && snap.cta.headingStyle?.color === snap.h1Color,
    ctaHeadingVisible: Boolean(snap.cta.heading && snap.cta.heading.includes('发送询盘')),
    shell: snap.topNav && snap.footer && snap.htmlDataTheme === 'light',
    noOverflow: snap.scrollWidth <= snap.innerWidth && 1280 <= snap.innerWidth,
    heroBrowseNavigates: catalogHref === '/zh/products' && catalogCards === 10,
    categoryDeepLink: deepLinkCards === 1 && deepLinkModel === 'FW-19',
    featuredNavigatesToPdp: (pdpTitle || '').includes('FW-19'),
    rfqHref,
    ...{ noConsoleErrors: errors.consoleErrors.length === 0, noPageErrors: errors.pageErrors.length === 0, noRequestFailures: errors.failedRequests.length === 0 },
  }

  record('zh-desktop', {
    checks,
    snap,
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 2. ar desktop: RTL + localized modules
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/ar/home-lab`, { waitUntil: 'networkidle' })
  const snap = await snapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'home-ar-desktop.png'), fullPage: true })

  const rtl = await page.evaluate(() => {
    const hero = document.querySelector('[data-testid="home-hero"]')
    const title = hero?.querySelector('h1')?.getBoundingClientRect()
    const visual = hero?.querySelector('[data-testid="home-hero-image"]')?.getBoundingClientRect()
    return { titleX: title?.x ?? null, visualX: visual?.x ?? null }
  })

  const checks = {
    status200: res?.status() === 200,
    dirRtl: snap.lang === 'ar' && snap.dir === 'rtl',
    arabicH1: snap.h1 === 'جنوط ومكوّنات صناعية تُصنع حسب مواصفاتك',
    arabicBadges: snap.trustBadges.join(' ').includes('تدقيق SGS'),
    arabicCategories:
      snap.categoryCards.length === 2 && snap.categoryCards.some((card) => card.text.includes('عجلات مطروقة')),
    arabicFeatured: snap.productCards.some((card) => card.text.includes('FW-19') && card.text.includes('الحد الأدنى 4 قطع')),
    arabicFaq: snap.faqCount === 5 && (snap.faqButtons[0]?.text || '').includes('ما هو الحد الأدنى للطلب'),
    ctaHrefsLocalized: snap.cta.rfq === '/ar/rfq' && snap.cta.products === '/ar/products',
    rtlLayoutMirrored: rtl.titleX !== null && rtl.visualX !== null && rtl.titleX > rtl.visualX,
    noOverflow: snap.scrollWidth <= snap.innerWidth,
    ...{ noConsoleErrors: errors.consoleErrors.length === 0, noPageErrors: errors.pageErrors.length === 0, noRequestFailures: errors.failedRequests.length === 0 },
  }

  record('ar-desktop', { checks, snap, rtl })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 3. th mobile: stacked modules, no overflow, FAQ works
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 390, height: 844 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/th/home-lab`, { waitUntil: 'networkidle' })
  const snap = await snapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'home-th-mobile.png'), fullPage: true })

  const faqItem = page.locator('[data-testid="home-faq-item-2"] button').first()
  await faqItem.click()
  await page.waitForTimeout(350)
  const faqExpanded = await faqItem.getAttribute('aria-expanded')

  const layout = await page.evaluate(() => {
    const stats = [...document.querySelectorAll('[data-testid="home-stats"] > div > div')]
    const cards = [...document.querySelectorAll('[data-testid^="home-product-"]')]
    const cardRect = cards[0]?.getBoundingClientRect()
    const statsXs = stats.map((el) => Math.round(el.getBoundingClientRect().x))
    return {
      productCards: cards.length,
      firstCardWidth: Math.round(cardRect?.width ?? 0),
      statsColumns: new Set(statsXs).size,
      heroCard: (() => {
        const rect = document.querySelector('[data-testid="home-hero-featured-card"]')?.getBoundingClientRect()
        return rect ? { left: rect.left, right: rect.right } : null
      })(),
    }
  })

  const checks = {
    status200: res?.status() === 200,
    langTh: snap.lang === 'th',
    thaiH1: snap.h1 === 'ล้อแม็กและชิ้นส่วนอุตสาหกรรม ผลิตตามสเปกของคุณ',
    thaiCategories: snap.categoryCards.some((card) => card.testId === 'home-category-forged-wheels' && card.text.includes('ล้อ forged')),
    thaiFeatured: snap.productCards.some((card) => card.text.includes('FW-19 ล้อ forged')),
    stackedLayout: layout.productCards === 6 && layout.firstCardWidth > 250 && layout.firstCardWidth <= 390,
    statsTwoColumns: layout.statsColumns === 2,
    heroCardInsideViewport: Boolean(layout.heroCard && layout.heroCard.left >= 0 && layout.heroCard.right <= 390),
    faqToggle: faqExpanded === 'true',
    noOverflow: snap.scrollWidth <= snap.innerWidth,
    ...{ noConsoleErrors: errors.consoleErrors.length === 0, noPageErrors: errors.pageErrors.length === 0, noRequestFailures: errors.failedRequests.length === 0 },
  }

  record('th-mobile', { checks, snap, layout })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 4. en desktop: English fallback + header/footer chrome
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/en/home-lab`, { waitUntil: 'networkidle' })
  const snap = await snapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'home-en-desktop.png'), fullPage: true })

  const checks = {
    status200: res?.status() === 200,
    langEn: snap.lang === 'en' && snap.dir === 'ltr',
    englishH1: snap.h1 === 'Custom wheels and industrial components, built to your specification',
    englishStats: snap.stats.includes('16+') && snap.stats.includes('4 pcs'),
    footerPresent: snap.footer === true,
    noOverflow: snap.scrollWidth <= snap.innerWidth,
    ...{ noConsoleErrors: errors.consoleErrors.length === 0, noPageErrors: errors.pageErrors.length === 0, noRequestFailures: errors.failedRequests.length === 0 },
  }

  record('en-desktop', { checks, snap })
  await errors.context.close()
}

await browser.close()
report.failed = failed
await fs.writeFile(path.join(evidenceDir, 'verify-b2b-home.json'), JSON.stringify(report, null, 2))
console.log(`\nOverall: ${failed ? 'FAIL' : 'PASS'}`)
if (failed) process.exit(1)
