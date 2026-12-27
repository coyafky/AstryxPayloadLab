import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'

const baseURL = process.env.BASE_URL || 'http://localhost:3000'
const evidenceDir = path.resolve('docs/evidence')
await fs.mkdir(evidenceDir, { recursive: true })

const cases = [
  {
    locale: 'en',
    dir: 'ltr',
    productName: 'Astryx × Payload Starter Kit',
    slidePrefix: 'Slide 1 of',
    path: '/en/astryx-lab',
  },
  {
    locale: 'zh',
    dir: 'ltr',
    productName: 'Astryx × Payload 入门套装',
    slidePrefix: '第 1 张幻灯片',
    path: '/zh/astryx-lab',
  },
  {
    locale: 'th',
    dir: 'ltr',
    productName: 'Astryx × Payload ชุดเริ่มต้น',
    slidePrefix: 'สไลด์ที่ 1',
    path: '/th/astryx-lab',
  },
  {
    locale: 'ar',
    dir: 'rtl',
    productName: 'Astryx × حزمة بداية Payload',
    slidePrefix: 'الشريحة ١',
    path: '/ar/astryx-lab',
  },
]

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = { baseURL, checkedAt: new Date().toISOString(), api: {}, locales: {} }
let failed = false

// Payload Local API / REST locale check
for (const { locale, productName } of cases) {
  const res = await fetch(`${baseURL}/api/products?limit=1&depth=0&locale=${locale}&where[model][equals]=LAB-01`)
  const data = await res.json()
  const name = data?.docs?.[0]?.name
  report.api[locale] = { ok: res.ok, name, matches: name === productName }
  if (!res.ok || name !== productName) failed = true
}

for (const viewport of [
  { name: 'desktop', width: 1280, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  for (const item of cases) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 })
    const page = await context.newPage()
    const consoleErrors = []
    const pageErrors = []
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
    page.on('pageerror', (err) => pageErrors.push(String(err)))

    const response = await page.goto(`${baseURL}${item.path}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(600)

    const info = await page.evaluate(({ productName, slidePrefix }) => {
      const html = document.documentElement
      const carousel = document.querySelector('[aria-roledescription="carousel"]')
      const slides = [...document.querySelectorAll('[aria-roledescription="slide"]')]
      const buttons = [...document.querySelectorAll('button')]
      const buttonLabels = buttons.map((b) => b.getAttribute('aria-label')).filter(Boolean)
      const switcher = [...document.querySelectorAll('nav a[hrefLang]')].map((a) => ({
        lang: a.getAttribute('lang'),
        href: a.getAttribute('href'),
      }))
      const firstSlide = slides[0]
      return {
        htmlLang: html.lang,
        htmlDir: html.dir,
        computedDirection: getComputedStyle(html).direction,
        bodyText: document.body.innerText,
        productNameRendered: document.body.innerText.includes(productName),
        slideCount: slides.length,
        firstSlideLabel: firstSlide?.getAttribute('aria-label') ?? null,
        firstSlideLabelMatches: firstSlide?.getAttribute('aria-label')?.startsWith(slidePrefix) ?? false,
        carouselDir: carousel ? getComputedStyle(carousel).direction : null,
        carouselButtonLabels: buttonLabels,
        switcher,
        docScrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        viewportWidth: window.innerWidth,
      }
    }, { productName: item.productName, slidePrefix: item.slidePrefix })

    // Carousel button click -> scroll should change (direction-aware)
    const before = await page.evaluate(() => {
      const scroller = document.querySelector('[aria-roledescription="carousel"] [role="group"]')
      return scroller ? scroller.scrollLeft : null
    })
    const carouselButtons = page.locator('[aria-roledescription="carousel"] button')
    const btnCount = await carouselButtons.count()
    let clicked = false
    if (btnCount >= 2) {
      await carouselButtons.last().click()
      await page.waitForTimeout(600)
      clicked = true
    }
    const after = await page.evaluate(() => {
      const scroller = document.querySelector('[aria-roledescription="carousel"] [role="group"]')
      return scroller ? scroller.scrollLeft : null
    })

    if (viewport.name === 'desktop' || item.locale === 'ar' || item.locale === 'zh') {
      await page.screenshot({
        path: path.join(evidenceDir, `i18n-${item.locale}-${viewport.name}.png`),
        fullPage: false,
      })
    }

    const checks = {
      pageStatus200: response?.status() === 200,
      htmlLang: info.htmlLang === item.locale,
      htmlDir: info.htmlDir === item.dir,
      computedDirection: info.computedDirection === item.dir,
      productNameRendered: info.productNameRendered,
      slideCount9: info.slideCount === 9,
      astryxLocaleCatalogApplied: info.firstSlideLabelMatches,
      carouselButtonsFound: clicked,
      carouselScrollChanged: before !== null && after !== null && before !== after,
      noHorizontalOverflow:
        info.docScrollWidth <= info.viewportWidth && info.bodyScrollWidth <= info.viewportWidth,
      hasLanguageSwitcher: info.switcher.length === 4,
      noConsoleErrors: consoleErrors.length === 0,
      noPageErrors: pageErrors.length === 0,
    }
    const pass = Object.values(checks).every(Boolean)
    if (!pass) failed = true

    const key = `${item.locale}-${viewport.name}`
    report.locales[key] = {
      path: item.path,
      viewport,
      checks,
      observed: {
        htmlLang: info.htmlLang,
        htmlDir: info.htmlDir,
        computedDirection: info.computedDirection,
        firstSlideLabel: info.firstSlideLabel,
        carouselDir: info.carouselDir,
        carouselButtonLabels: info.carouselButtonLabels,
        switcher: info.switcher,
        carouselScroll: { before, after },
      },
      consoleErrors,
      pageErrors,
    }
    await context.close()
  }
}

await browser.close()
await fs.writeFile(path.join(evidenceDir, 'verify-i18n.json'), JSON.stringify(report, null, 2))
const summary = Object.fromEntries(
  Object.entries(report.locales).map(([k, v]) => [k, { pass: Object.values(v.checks).every(Boolean), checks: v.checks }]),
)
console.log(JSON.stringify({ api: report.api, summary }, null, 2))
process.exit(failed ? 1 : 0)
