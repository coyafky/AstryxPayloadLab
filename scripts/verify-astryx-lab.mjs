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

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => pageErrors.push(String(err)))
  page.on('requestfailed', (req) => {
    requestFailures.push(`${req.method()} ${req.url()} :: ${req.failure()?.errorText}`)
  })

  const response = await page.goto(`${baseURL}/astryx-lab`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)

  const initial = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.astryx-card')]
    const buttons = [...document.querySelectorAll('.astryx-button')]
    const firstCardStyle = cards[0] ? getComputedStyle(cards[0]) : null
    const firstButtonStyle = buttons[0] ? getComputedStyle(buttons[0]) : null
    const img = document.querySelector('.astryx-card img')
    return {
      title: document.title,
      viewportWidth: window.innerWidth,
      documentScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      cardCount: cards.length,
      buttonCount: buttons.length,
      hasProductName: document.body.innerText.includes('Astryx × Payload Starter Kit'),
      hasProductDescription: document.body.innerText.includes('A demo product seeded in Payload'),
      cardBackground: firstCardStyle?.backgroundColor,
      cardBorderRadius: firstCardStyle?.borderRadius,
      cardBorderStyle: firstCardStyle?.borderStyle,
      buttonBackground: firstButtonStyle?.backgroundColor,
      buttonTextColor: firstButtonStyle?.color,
      buttonHeight: firstButtonStyle?.height,
      productImage: img
        ? {
            src: img.getAttribute('src'),
            complete: img.complete,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
          }
        : null,
      links: buttons.map((el) => ({ tag: el.tagName, href: el.getAttribute('href'), text: el.textContent?.trim() })),
    }
  })

  await page.screenshot({
    path: path.join(evidenceDir, `${prefix}-astryx-lab-${viewport.name}.png`),
    fullPage: true,
  })

  // Exercise the Client Component (Astryx Button onClick).
  const interactiveButton = page.getByRole('button', { name: 'Test interaction' })
  await interactiveButton.click()
  await page.waitForTimeout(200)
  const interaction = {
    labelAfterClick: await page
      .locator('.astryx-button')
      .filter({ hasText: 'Clicked 1 time' })
      .first()
      .textContent()
      .catch(() => null),
    resetVisible: await page.getByRole('button', { name: 'Reset' }).isVisible().catch(() => false),
  }
  await page.screenshot({
    path: path.join(evidenceDir, `${prefix}-astryx-lab-${viewport.name}-after-click.png`),
    fullPage: true,
  })

  // Check the untouched Payload template homepage in the same browser session.
  const homeResponse = await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  const home = await page.evaluate(() => ({
    statusTitle: document.title,
    htmlDataTheme: document.documentElement.getAttribute('data-theme'),
    scrollWidth: document.documentElement.scrollWidth,
    bodyTextLength: document.body.innerText.length,
    headerVisible: Boolean(document.querySelector('header')),
    footerVisible: Boolean(document.querySelector('footer')),
    siteTopNavVisible: Boolean(document.querySelector('[data-testid="site-topnav"]')),
    h1: document.querySelector('h1')?.textContent?.trim() || null,
  }))
  await page.screenshot({
    path: path.join(evidenceDir, `${prefix}-homepage-${viewport.name}.png`),
    fullPage: true,
  })

  // Check Payload admin is reachable.
  const adminResponse = await page.goto(`${baseURL}/admin`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  const admin = {
    status: adminResponse?.status(),
    textSnippet: (await page.locator('body').innerText()).slice(0, 160),
  }
  await page.screenshot({
    path: path.join(evidenceDir, `${prefix}-admin-${viewport.name}.png`),
    fullPage: true,
  })

  const checks = {
    labStatus200: response?.status() === 200,
    homeStatus200: homeResponse?.status() === 200,
    adminStatus200: adminResponse?.status() === 200,
    noHorizontalOverflow:
      initial.documentScrollWidth <= initial.viewportWidth && initial.bodyScrollWidth <= initial.viewportWidth,
    atLeastThreeCards: initial.cardCount >= 3,
    atLeastTwoCards: initial.cardCount >= 2,
    buttonsRendered: initial.buttonCount >= 3,
    productNameRendered: initial.hasProductName,
    productDescriptionRendered: initial.hasProductDescription,
    productImageLoaded: Boolean(initial.productImage?.complete && initial.productImage?.naturalWidth > 0),
    cardsStyled: Boolean(
      initial.cardBorderStyle !== 'none' && initial.cardBackground && initial.cardBorderRadius !== '0px',
    ),
    buttonsStyled: Boolean(initial.buttonBackground && initial.buttonHeight),
    interactionWorks: Boolean(interaction.labelAfterClick && interaction.resetVisible),
    noConsoleErrors: consoleErrors.length === 0,
    noPageErrors: pageErrors.length === 0,
    noRequestFailures: requestFailures.length === 0,
    homeNoOverflow: home.scrollWidth <= viewport.width,
    homeThemeSet: home.htmlDataTheme === 'light' || home.htmlDataTheme === 'dark',
    homeHasChrome: (home.headerVisible || home.siteTopNavVisible) && home.footerVisible,
    adminReachable: adminResponse?.status() === 200,
  }

  const viewportFailed = Object.entries(checks).some(([, ok]) => !ok)
  if (viewportFailed) failed = true

  report.viewports[viewport.name] = {
    viewport,
    checks,
    initial,
    interaction,
    home,
    admin,
    consoleErrors,
    pageErrors,
    requestFailures,
  }

  await context.close()
}

await browser.close()

report.failed = failed
const reportPath = path.join(evidenceDir, `verify-${prefix}.json`)
await fs.writeFile(reportPath, JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
if (failed) process.exitCode = 1
