import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'

const baseURL = process.env.BASE_URL || 'http://localhost:3000'
const prefix = process.env.SHOT_PREFIX || 'dev'
const evidenceDir = path.resolve('docs/evidence')
await fs.mkdir(evidenceDir, { recursive: true })

const viewports = [
  { name: 'desktop', width: 1280, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const report = { baseURL, prefix, checkedAt: new Date().toISOString(), viewports: {} }
let failed = false

for (const viewport of viewports) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()
  const consoleErrors = []
  const pageErrors = []
  const requestFailures = []
  page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
  page.on('pageerror', (err) => pageErrors.push(String(err)))
  page.on('requestfailed', (req) => requestFailures.push(`${req.method()} ${req.url()} :: ${req.failure()?.errorText}`))

  const response = await page.goto(`${baseURL}/astryx-lab`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)

  const initial = await page.evaluate(async () => {
    const carousel = document.querySelector('[aria-roledescription="carousel"]')
    const slides = [...document.querySelectorAll('[aria-roledescription="slide"]')]
    const imgs = slides.map((s) => s.querySelector('img'))
    const scroller = carousel?.querySelector('[role="group"]') ?? carousel?.firstElementChild
    return {
      status: document.querySelector('h1')?.textContent?.trim(),
      carouselFound: Boolean(carousel),
      carouselLabel: carousel?.getAttribute('aria-label'),
      slideCount: slides.length,
      images: imgs.map((img) => ({ ok: Boolean(img?.complete && img?.naturalWidth > 0), alt: img?.alt, width: img?.naturalWidth, height: img?.naturalHeight })),
      viewportWidth: window.innerWidth,
      docScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      carouselButtons: [...document.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.textContent?.trim()).filter(Boolean),
      allImageSourcesOk: (await Promise.all(imgs.map(async (img) => {
        if (!img?.src) return false
        const res = await fetch(img.src)
        return res.ok
      }))).every(Boolean),
    }
  })

  // Find carousel next/prev buttons by accessible label or icon button near carousel
  const nextButton = page.locator('button').filter({ has: page.locator('svg') }).last()
  const carouselBefore = await page.evaluate(() => {
    const carousel = document.querySelector('[aria-roledescription="carousel"]')
    const scroller = carousel?.querySelector('[role="group"]')
    return scroller ? { scrollLeft: scroller.scrollLeft, scrollWidth: scroller.scrollWidth, clientWidth: scroller.clientWidth } : null
  })

  let clickedNext = false
  const buttonLabels = await page.evaluate(() => [...document.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.textContent?.trim()))
  const nextIdx = buttonLabels.findIndex((l) => l && /next|forward|下/i.test(l))
  if (nextIdx >= 0) {
    await page.locator('button').nth(nextIdx).click()
    clickedNext = true
  } else {
    const buttons = page.locator('[aria-roledescription="carousel"] button')
    const count = await buttons.count()
    if (count >= 2) {
      await buttons.last().click()
      clickedNext = true
    }
  }
  await page.waitForTimeout(700)
  const carouselAfter = await page.evaluate(() => {
    const carousel = document.querySelector('[aria-roledescription="carousel"]')
    const scroller = carousel?.querySelector('[role="group"]')
    return scroller ? { scrollLeft: scroller.scrollLeft } : null
  })

  await page.screenshot({ path: path.join(evidenceDir, `carousel-${prefix}-${viewport.name}.png`), fullPage: false })

  const checks = {
    pageStatus200: response?.status() === 200,
    carouselFound: initial.carouselFound,
    slideCount: initial.slideCount === 9,
    allImageSlotsRendered: initial.images.length === 9 && initial.images.every((i) => Boolean(i.alt)),
    allImageSourcesOk: initial.allImageSourcesOk,
    visibleImagesLoaded: initial.images.slice(0, 2).every((i) => i.ok),
    noHorizontalOverflow: initial.docScrollWidth <= initial.viewportWidth && initial.bodyScrollWidth <= initial.viewportWidth,
    carouselButtonsVisible: initial.carouselButtons.length > 0,
    clickedNext,
    carouselScrolled: Boolean(carouselBefore && carouselAfter && carouselAfter.scrollLeft > carouselBefore.scrollLeft),
    noConsoleErrors: consoleErrors.length === 0,
    noPageErrors: pageErrors.length === 0,
    noRequestFailures: requestFailures.length === 0,
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true

  report.viewports[viewport.name] = {
    viewport: { width: viewport.width, height: viewport.height },
    initial,
    carouselBefore,
    carouselAfter,
    checks,
    consoleErrors,
    pageErrors,
    requestFailures,
  }
  await context.close()
}

await browser.close()
await fs.writeFile(path.join(evidenceDir, `verify-carousel-${prefix}.json`), JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
process.exit(failed ? 1 : 0)
