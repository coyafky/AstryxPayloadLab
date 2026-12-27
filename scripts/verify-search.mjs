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

async function apiSearch(locale, q, limit = 8) {
  const res = await api.get(`/api/search?locale=${locale}&q=${encodeURIComponent(q)}&limit=${limit}`)
  const data = await res.json().catch(() => null)
  return { status: res.status(), data }
}

// ---------------------------------------------------------------------------
// 1. Search API: model, keyword, application in all locales
// ---------------------------------------------------------------------------
{
  const cases = [
    {
      key: 'model',
      locale: 'zh',
      q: 'PX-200',
      expect: (d) => d.total === 1 && d.items[0].model === 'PX-200' && d.items[0].name.includes('工业离心泵'),
    },
    {
      key: 'keyword-pump',
      locale: 'en',
      q: 'pump',
      expect: (d) => d.total >= 2 && d.items.some((x) => x.model === 'PX-200') && d.items.some((x) => x.model === 'IE4-75'),
    },
    {
      key: 'keyword-food',
      locale: 'en',
      q: 'food',
      expect: (d) => d.total >= 2 && d.items.some((x) => x.model === 'PX-200') && d.items.some((x) => x.model === 'VF-150'),
    },
    {
      key: 'application-zh',
      locale: 'zh',
      q: '水处理',
      expect: (d) =>
        d.total === 4 &&
        ['PX-200', 'VF-150', 'PT-500', 'AU-80'].every((m) => d.items.some((x) => x.model === m)),
    },
    {
      key: 'application-ar',
      locale: 'ar',
      q: 'معالجة',
      expect: (d) => d.total === 4 && d.items.some((x) => x.model === 'PX-200' && x.name.includes('مضخة')),
    },
    {
      key: 'application-th',
      locale: 'th',
      q: 'อาหาร',
      expect: (d) => d.total === 2 && d.items.some((x) => x.model === 'PX-200' && x.name.includes('ปั๊ม')),
    },
    {
      key: 'no-match',
      locale: 'en',
      q: 'zzzz-no-such-model',
      expect: (d) => d.total === 0 && d.items.length === 0,
    },
    {
      key: 'empty-limit',
      locale: 'en',
      q: '',
      limit: 4,
      expect: (d) => d.total === 4 && d.items.length === 4,
    },
  ]

  const results = {}
  for (const item of cases) {
    const res = await apiSearch(item.locale, item.q, item.limit ?? 8)
    const hrefOk = (res.data?.items ?? []).every(
      (x) => x.slug && x.href === `/${item.locale}/products/${x.slug}`,
    )
    const pass = res.status === 200 && res.data?.ok === true && item.expect(res.data) && hrefOk
    if (!pass) failed = true
    results[item.key] = {
      pass,
      status: res.status,
      total: res.data?.total ?? null,
      models: (res.data?.items ?? []).map((x) => x.model),
      hrefOk,
    }
  }
  report.api = results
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
    // Closing the palette or typing a new query aborts an in-flight search
    // suggestion request by design (SearchSource.cancel); ignore those.
    if (req.url().includes('/api/search') && req.failure()?.errorText === 'net::ERR_ABORTED') return
    failedRequests.push(`${req.method()} ${req.url()} :: ${req.failure()?.errorText}`)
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

const resultCards = (page) => page.locator('[data-testid="search-results"] > div')

// ---------------------------------------------------------------------------
// 2. CommandPalette + search page + Typeahead + PowerSearch (zh desktop)
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors

  // CommandPalette from top nav on nav-lab
  const navRes = await page.goto(`${baseURL}/zh/nav-lab`, { waitUntil: 'networkidle' })
  const trigger = page.locator('[data-testid="global-search-trigger"]')
  const triggerVisible = await trigger.isVisible()
  await trigger.click()
  await page.waitForSelector('dialog[open]', { timeout: 5000 })
  await page.waitForTimeout(700)
  const palette = page.locator('dialog[open]')
  const paletteInput = palette.locator('input').first()
  const focusedIsPaletteInput = await paletteInput.evaluate((el) => el === document.activeElement)
  const bootstrapText = await palette.innerText()
  await page.screenshot({ path: path.join(evidenceDir, 'search-zh-palette.png') })

  await paletteInput.fill('PX')
  await page.waitForTimeout(800)
  const queryPaletteText = await palette.innerText()
  const queryOptions = await palette.locator('[role="option"]').evaluateAll((els) =>
    els.map((el) => el.innerText.replace(/\s+/g, ' ').trim()),
  )
  await page.screenshot({ path: path.join(evidenceDir, 'search-zh-palette-query.png') })
  await paletteInput.press('ArrowDown')
  await page.waitForTimeout(200)
  await Promise.all([
    page.waitForURL('**/zh/products/px-200-industrial-centrifugal-pump'),
    paletteInput.press('Enter'),
  ])
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(400)

  const paletteProductTitle = await page.locator('[data-testid="product-title"]').innerText()
  const paletteClosedAfterSelect = (await page.locator('dialog[open]').count()) === 0

  // Search results page still lists the product with RFQ and detail links
  await page.goto(`${baseURL}/zh/search?q=PX-200`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  const paletteSelectedCount = await resultCards(page).count()
  const paletteSelectedCountText = (await page.locator('[data-testid="search-result-count"]').innerText()).trim()
  const paletteSelectedCardText = await resultCards(page).first().innerText()
  const paletteSelectedRfqHref = await resultCards(page).locator('a[href^="/zh/rfq?product="]').first().getAttribute('href')
  const searchDetailHref = await resultCards(page)
    .locator('a[href^="/zh/products/"]')
    .first()
    .getAttribute('href')

  // Keyboard shortcut Cmd+K + Escape
  await page.goto(`${baseURL}/zh/nav-lab`, { waitUntil: 'networkidle' })
  await page.keyboard.press('Meta+k')
  await page.waitForSelector('dialog[open]', { timeout: 5000 })
  const shortcutOpened = (await page.locator('dialog[open]').count()) === 1
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  const shortcutClosed = (await page.locator('dialog[open]').count()) === 0

  // Search page default
  const searchRes = await page.goto(`${baseURL}/zh/search`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  const defaultCount = await resultCards(page).count()
  const defaultCountText = (await page.locator('[data-testid="search-result-count"]').innerText()).trim()
  const defaultHeading = (await page.locator('#search-results-heading').innerText()).trim()
  const defaultFirstCard = await resultCards(page).first().innerText()
  const templatePosts = await page.getByRole('link', { name: 'Posts', exact: true }).count()
  const topNavVisible = await page.locator('[data-testid="site-topnav"]').isVisible()
  const footerVisible = await page.locator('[data-testid="site-footer"]').isVisible()
  const overflowDefault = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  await page.screenshot({ path: path.join(evidenceDir, 'search-zh-desktop.png') })

  // Typeahead suggestions
  const typeahead = page.locator('input[data-testid="search-typeahead"]')
  await typeahead.fill('泵')
  await page.waitForTimeout(450)
  const suggestionOptions = await page.locator('[role="option"]:visible').allInnerTexts()
  await page.screenshot({ path: path.join(evidenceDir, 'search-zh-typeahead.png') })
  await page.locator('[role="option"]:visible').first().click()
  await page.waitForTimeout(500)
  const taUrl = page.url()
  const taCards = await resultCards(page).count()
  const taCountText = (await page.locator('[data-testid="search-result-count"]').innerText()).trim()
  const taCardText = await resultCards(page).first().innerText()
  await page.locator('[data-testid="search-clear"]').click()
  await page.waitForTimeout(350)
  const clearedAfterTypeahead = (await resultCards(page).count()) === 10

  // Example chip
  await page.locator('[data-testid="search-example-食品加工"]').click()
  await page.waitForTimeout(400)
  const exampleCards = await resultCards(page).count()
  const exampleCardText = await resultCards(page).first().innerText()
  const exampleUrl = page.url()
  await page.locator('[data-testid="search-clear"]').click()
  await page.waitForTimeout(300)

  // Keyword query via search button
  await typeahead.fill('水处理')
  await page.locator('[data-testid="search-submit"]').click()
  await page.waitForTimeout(450)
  const keywordCards = await resultCards(page).count()
  const keywordCountText = (await page.locator('[data-testid="search-result-count"]').innerText()).trim()
  await page.locator('[data-testid="search-clear"]').click()
  await page.waitForTimeout(350)

  // PowerSearch: model filter
  const powerInput = page.locator('input[data-testid="power-search"]')
  await powerInput.click()
  await page.waitForTimeout(350)
  const powerFieldOptions = await page.locator('[role="option"]:visible').allInnerTexts()
  await page.locator('[role="option"]:visible').filter({ hasText: '型号' }).first().click()
  await page.waitForTimeout(350)
  const valueInput = page.locator('input[placeholder="输入值……"]:visible')
  await valueInput.fill('PX-200')
  await page.waitForTimeout(150)
  await page.getByRole('button', { name: '应用', exact: true }).click()
  await page.waitForTimeout(450)
  const modelFilterCards = await resultCards(page).count()
  const modelFilterCountText = (await page.locator('[data-testid="search-result-count"]').innerText()).trim()
  const modelFilterCardText = await resultCards(page).first().innerText()
  const modelTokenLabel = await page
    .locator('button[aria-label*="型号"]')
    .first()
    .getAttribute('aria-label')
    .catch(() => null)
  await page.screenshot({ path: path.join(evidenceDir, 'search-zh-powersearch.png') })
  await page.locator('[data-testid="search-clear"]').click()
  await page.waitForTimeout(350)
  const clearedAfterModel = (await resultCards(page).count()) === 10

  // PowerSearch: application scenario enum
  await powerInput.click()
  await page.waitForTimeout(350)
  await page.locator('[role="option"]:visible').filter({ hasText: '应用场景' }).first().click()
  await page.waitForTimeout(350)
  const valueSelect = page.locator('button:visible').filter({ hasText: '选择' }).first()
  await valueSelect.click()
  await page.waitForTimeout(350)
  const appOptions = await page.locator('[role="option"]:visible').allInnerTexts()
  await page.locator('[role="option"]:visible').filter({ hasText: '水处理' }).first().click()
  await page.waitForTimeout(500)
  const appFilterCards = await resultCards(page).count()
  const appFilterModels = await resultCards(page).evaluateAll((els) =>
    els.map((el) => el.querySelector('span')?.textContent?.trim() ?? el.innerText.slice(0, 20)),
  )
  const appTokenLabel = await page
    .locator('button[aria-label*="应用场景"]')
    .first()
    .getAttribute('aria-label')
    .catch(() => null)
  await page.screenshot({ path: path.join(evidenceDir, 'search-zh-powersearch-application.png') })
  await page.locator('[data-testid="search-clear"]').click()
  await page.waitForTimeout(350)
  const clearedAfterApp = (await resultCards(page).count()) === 10

  // Empty state
  await typeahead.fill('zzzz-no-match')
  await page.waitForTimeout(400)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  const emptyCards = await resultCards(page).count()
  const emptyVisible = await page.locator('[data-testid="search-empty"]').isVisible()
  await page.locator('[data-testid="search-empty-clear"]').click()
  await page.waitForTimeout(350)
  const clearedAfterEmpty = (await resultCards(page).count()) === 10

  const overflowEnd = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))

  const checks = {
    navStatus200: navRes?.status() === 200,
    searchStatus200: searchRes?.status() === 200,
    triggerVisible,
    paletteOpened: true,
    paletteInputFocused: focusedIsPaletteInput,
    paletteBootstrapGroups:
      bootstrapText.includes('产品') &&
      bootstrapText.includes('页面') &&
      bootstrapText.includes('PX-200 工业离心泵') &&
      bootstrapText.includes('提交询盘'),
    paletteQueryShowsProductAndAction:
      queryPaletteText.includes('PX-200 工业离心泵') &&
      queryPaletteText.includes('查看“PX”的全部结果') &&
      queryOptions.some((t) => t.includes('PX-200 工业离心泵')),
    paletteEnterOpensProduct:
      paletteProductTitle.includes('PX-200 工业离心泵') && paletteClosedAfterSelect,
    paletteQuerySearchResults:
      paletteSelectedCount === 1 &&
      paletteSelectedCountText === '找到 1 个产品' &&
      paletteSelectedCardText.includes('PX-200 工业离心泵') &&
      paletteSelectedRfqHref === '/zh/rfq?product=2' &&
      searchDetailHref === '/zh/products/px-200-industrial-centrifugal-pump',
    cmdKShortcut: shortcutOpened && shortcutClosed,
    defaultResults: defaultCount === 10 && defaultCountText === '找到 10 个产品' && defaultHeading === '全部产品' && defaultFirstCard.includes('LAB-01'),
    shellChrome: topNavVisible && footerVisible && templatePosts === 0,
    typeaheadSuggestions:
      suggestionOptions.some((t) => t.includes('PX-200 工业离心泵')) &&
      suggestionOptions.some((t) => t.includes('IE4-75')),
    typeaheadSelection:
      taUrl.endsWith('/zh/search?q=PX-200') && taCards === 1 && taCountText === '找到 1 个产品' && taCardText.includes('PX-200 工业离心泵'),
    clearAfterTypeahead: clearedAfterTypeahead,
    exampleChip: exampleCards === 1 && exampleCardText.includes('VF-150') && exampleUrl.includes('q=') && clearedAfterTypeahead,
    keywordQuery: keywordCards === 4 && keywordCountText === '找到 4 个产品',
    powerSearchFieldOptions:
      powerFieldOptions.some((t) => t.includes('型号')) &&
      powerFieldOptions.some((t) => t.includes('关键词')) &&
      powerFieldOptions.some((t) => t.includes('应用场景')),
    powerSearchModelFilter:
      modelFilterCards === 1 &&
      modelFilterCountText === '找到 1 个产品' &&
      modelFilterCardText.includes('PX-200') &&
      Boolean(modelTokenLabel?.includes('PX-200')) &&
      clearedAfterModel,
    powerSearchApplicationFilter:
      appOptions.some((t) => t.includes('水处理')) &&
      appFilterCards === 4 &&
      JSON.stringify(appFilterModels.sort()) === JSON.stringify(['AU-80', 'PT-500', 'PX-200', 'VF-150'].sort()) &&
      Boolean(appTokenLabel?.includes('水处理')) &&
      clearedAfterApp,
    emptyState: emptyCards === 0 && emptyVisible && clearedAfterEmpty,
    noOverflow:
      overflowDefault.doc <= overflowDefault.viewport &&
      overflowDefault.body <= overflowDefault.viewport &&
      overflowEnd.doc <= overflowEnd.viewport &&
      overflowEnd.body <= overflowEnd.viewport,
    ...noErrors(errors),
  }

  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['zh-desktop'] = {
    pass,
    checks,
    observed: {
      suggestionOptions,
      queryOptions,
      taUrl,
      exampleUrl,
      modelTokenLabel,
      appTokenLabel,
      appFilterModels,
      paletteSelectedRfqHref,
      paletteProductTitle,
      searchDetailHref,
    },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 3. Arabic desktop RTL
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/ar/search`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  const html = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
  }))
  const defaultCount = await resultCards(page).count()
  const countText = (await page.locator('[data-testid="search-result-count"]').innerText()).trim()
  const headingText = (await page.locator('#search-results-heading').innerText()).trim()
  const typeahead = page.locator('input[data-testid="search-typeahead"]')
  await typeahead.fill('مضخة')
  await page.waitForTimeout(450)
  const options = await page.locator('[role="option"]:visible').allInnerTexts()
  await page.locator('[role="option"]:visible').first().click()
  await page.waitForTimeout(500)
  const urlAfter = page.url()
  const resultCountAfter = await resultCards(page).count()
  const cardText = await resultCards(page).first().innerText()
  const overflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  await page.screenshot({ path: path.join(evidenceDir, 'search-ar-desktop.png') })
  await page.locator('[data-testid="global-search-trigger"]').click()
  await page.waitForSelector('dialog[open]', { timeout: 5000 })
  const palette = page.locator('dialog[open]')
  await palette.locator('input').first().fill('PX')
  await page.waitForTimeout(800)
  const paletteText = await palette.innerText()
  await page.screenshot({ path: path.join(evidenceDir, 'search-ar-palette.png') })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)

  const checks = {
    status200: res?.status() === 200,
    htmlArRtl: html.lang === 'ar' && html.dir === 'rtl',
    defaultResults: defaultCount === 10 && countText === '10 من المنتجات المطابقة' && headingText === 'جميع المنتجات',
    typeaheadSuggestions: options.some((t) => t.includes('PX-200') && t.includes('مضخة')),
    typeaheadSelection:
      urlAfter.endsWith('/ar/search?q=PX-200') && resultCountAfter === 1 && cardText.includes('PX-200') && cardText.includes('مضخة'),
    paletteArabicSuggestions:
      paletteText.includes('PX-200 مضخة طرد مركزي صناعية') && paletteText.includes('عرض كل نتائج “PX”'),
    noOverflow: overflow.doc <= overflow.viewport && overflow.body <= overflow.viewport,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['ar-desktop'] = {
    pass,
    checks,
    observed: { options, urlAfter, paletteText: paletteText.slice(0, 500) },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 4. Thai mobile
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 390, height: 844 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/th/search`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  const defaultCount = await resultCards(page).count()
  const overflowDefault = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  const topNavBox = await page.locator('[data-testid="site-topnav"]').boundingBox()
  const searchTriggerVisible = await page.locator('[data-testid="global-search-trigger"]').isVisible()
  const powerSearchVisible = await page.locator('input[data-testid="power-search"]').isVisible()
  await page.screenshot({ path: path.join(evidenceDir, 'search-th-mobile.png') })

  const typeahead = page.locator('input[data-testid="search-typeahead"]')
  await typeahead.fill('ปั๊ม')
  await page.waitForTimeout(500)
  const options = await page.locator('[role="option"]:visible').allInnerTexts()
  await page.locator('[role="option"]:visible').first().click()
  await page.waitForTimeout(500)
  const urlAfter = page.url()
  const resultCountAfter = await resultCards(page).count()
  const cardText = await resultCards(page).first().innerText()
  const overflowAfter = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }))
  await page.locator('[data-testid="global-search-trigger"]').click()
  await page.waitForSelector('dialog[open]', { timeout: 5000 })
  const paletteVisible = await page.locator('dialog[open]').isVisible()
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)

  const checks = {
    status200: res?.status() === 200,
    defaultResults: defaultCount === 10,
    topNavFitsMobile: topNavBox !== null && topNavBox.width <= 390,
    searchTriggerAndPowerSearchVisible: searchTriggerVisible && powerSearchVisible,
    typeaheadSuggestions: options.some((t) => t.includes('PX-200') && t.includes('ปั๊ม')),
    typeaheadSelection:
      urlAfter.endsWith('/th/search?q=PX-200') && resultCountAfter === 1 && cardText.includes('PX-200') && cardText.includes('ปั๊ม'),
    paletteOpensOnMobile: paletteVisible,
    noOverflow:
      overflowDefault.doc <= overflowDefault.viewport &&
      overflowDefault.body <= overflowDefault.viewport &&
      overflowAfter.doc <= overflowAfter.viewport &&
      overflowAfter.body <= overflowAfter.viewport,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['th-mobile'] = {
    pass,
    checks,
    observed: { options, urlAfter, topNavBox },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 5. Legacy /search redirect to localized Astryx search
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 1000 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/search?q=pump`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  const finalUrl = page.url()
  const html = await page.evaluate(() => document.documentElement.lang)
  const count = await resultCards(page).count()
  const heading = (await page.locator('h1').innerText()).trim()
  const topNav = await page.locator('[data-testid="site-topnav"]').isVisible()
  const footer = await page.locator('[data-testid="site-footer"]').isVisible()
  const checks = {
    status200: res?.status() === 200,
    redirectedToEnglish: finalUrl.endsWith('/en/search?q=pump'),
    htmlLangEn: html === 'en',
    resultsForPump: count >= 2,
    headingEn: heading === 'Search models, keywords and applications',
    shellChrome: topNav && footer,
    ...noErrors(errors),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true
  report.flows['legacy-redirect'] = {
    pass,
    checks,
    observed: { finalUrl, count, heading },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  }
  await errors.context.close()
}

await api.dispose()
await browser.close()
await fs.writeFile(path.join(evidenceDir, 'verify-search.json'), JSON.stringify(report, null, 2))
const summary = {
  api: Object.fromEntries(Object.entries(report.api).map(([k, v]) => [k, v.pass])),
  flows: Object.fromEntries(Object.entries(report.flows).map(([k, v]) => [k, v.pass])),
}
console.log(JSON.stringify(summary, null, 2))
process.exit(failed ? 1 : 0)
