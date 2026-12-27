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

const errorChecks = (errors) => ({
  noConsoleErrors: errors.consoleErrors.length === 0,
  noPageErrors: errors.pageErrors.length === 0,
  noRequestFailures: errors.failedRequests.length === 0,
})

async function catalogSnapshot(page) {
  return page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-testid="catalog-card"]')]
    return {
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      title: document.title,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      cards: cards.map((card) => ({
        model: card.getAttribute('data-model'),
        category: card.getAttribute('data-category'),
        text: card.textContent?.replace(/\s+/g, ' ').trim() ?? '',
        href: card.querySelector('a')?.getAttribute('href') ?? null,
      })),
      countText: document.querySelector('[data-testid="catalog-results-count"]')?.textContent?.trim(),
      categories: [...document.querySelectorAll('[data-testid="catalog-categories"] button')].map((btn) => ({
        testId: btn.getAttribute('data-testid'),
        text: btn.textContent?.replace(/\s+/g, ' ').trim(),
        pressed: btn.getAttribute('aria-pressed'),
      })),
      facetGroups: [...document.querySelectorAll('[data-facet-group]')].map((group) => ({
        key: group.getAttribute('data-facet-group'),
        legend: group.querySelector('legend')?.textContent?.trim(),
        options: [...group.querySelectorAll('[data-facet-key]')].map((input) => ({
          key: input.getAttribute('data-facet-key'),
          value: input.getAttribute('data-facet-value'),
          checked: input.checked,
        })),
      })),
      tray: document.querySelector('[data-testid="compare-tray"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
      trayCount: document.querySelector('[data-testid="compare-count"]')?.textContent?.trim() ?? null,
      limitMessage: document.querySelector('[data-testid="compare-limit-message"]')?.textContent?.trim() ?? null,
      empty: Boolean(document.querySelector('[data-testid="catalog-empty"]')),
      filtersCollapsible: Boolean(document.querySelector('[data-testid="catalog-filters-collapsible"]')),
      firstFacetVisible: (() => {
        const el = document.querySelector('[data-facet-key]')
        if (!el) return false
        const rect = el.closest('label')?.getBoundingClientRect()
        return Boolean(rect && rect.width > 0 && rect.height > 0)
      })(),
    }
  })
}

async function compareSnapshot(page) {
  return page.evaluate(() => {
    const rows = [...document.querySelectorAll('[data-testid^="compare-row-"]')]
    return {
      dir: document.documentElement.dir,
      title: document.title,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      rows: rows.length,
      differs: rows.filter((row) => row.getAttribute('data-differs') === 'true').length,
      rowMap: Object.fromEntries(
        rows.map((row) => [
          row.getAttribute('data-testid'),
          {
            differs: row.getAttribute('data-differs'),
            text: row.textContent?.replace(/\s+/g, ' ').trim(),
          },
        ]),
      ),
      columns: [...document.querySelectorAll('[data-testid^="compare-col-"]')].map((col) => ({
        testId: col.getAttribute('data-testid'),
        text: col.textContent?.replace(/\s+/g, ' ').trim(),
      })),
      rfqLinks: [...document.querySelectorAll('[data-testid^="compare-rfq-"]')].map((link) => link.getAttribute('href')),
      empty: Boolean(document.querySelector('[data-testid="compare-empty"]')),
      tableWrap: (() => {
        const wrap = document.querySelector('[data-testid="compare-table-wrap"]')
        if (!wrap) return null
        return { scrollWidth: wrap.scrollWidth, clientWidth: wrap.clientWidth }
      })(),
    }
  })
}

async function clickFacet(page, key, value) {
  const label = page.locator(`[data-facet-key="${key}"][data-facet-value="${value}"]`).locator('..')
  await label.click()
  await page.waitForTimeout(250)
}

// ---------------------------------------------------------------------------
// 1. zh desktop: list, search, category, facets, sort, empty, compare flow
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/zh/products`, { waitUntil: 'networkidle' })
  const initial = await catalogSnapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'catalog-zh-desktop.png'), fullPage: true })

  // Search by model.
  await page.locator('[data-testid="catalog-search"]').fill('FW-19')
  await page.waitForTimeout(250)
  const search = await catalogSnapshot(page)
  await page.locator('[data-testid="catalog-search"]').fill('')
  await page.waitForTimeout(250)
  const afterSearchClear = await catalogSnapshot(page)

  // Category tab -> template facets only for that category.
  await page.locator('[data-testid="catalog-category-forged-wheels"]').click()
  await page.waitForTimeout(250)
  const forged = await catalogSnapshot(page)
  await page.locator('[data-testid="catalog-category-all"]').click()
  await page.waitForTimeout(250)

  // Facet filter: diameter = 19.
  await clickFacet(page, 'diameter', '19')
  const filtered = await catalogSnapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'catalog-zh-filtered.png'), fullPage: true })

  // Clear filters.
  await page.locator('[data-testid="catalog-clear"]').click()
  await page.waitForTimeout(250)
  const cleared = await catalogSnapshot(page)

  // Sort: price asc -> VF-150 ($18), price desc -> AU-80 ($680), MOQ asc -> 1 pc first.
  await page.locator('[data-testid="catalog-sort"]').selectOption('priceAsc')
  await page.waitForTimeout(200)
  const priceAsc = (await catalogSnapshot(page)).cards[0]?.model
  await page.locator('[data-testid="catalog-sort"]').selectOption('priceDesc')
  await page.waitForTimeout(200)
  const priceDesc = (await catalogSnapshot(page)).cards[0]?.model
  await page.locator('[data-testid="catalog-sort"]').selectOption('moqAsc')
  await page.waitForTimeout(200)
  const moqAsc = await catalogSnapshot(page)
  await page.locator('[data-testid="catalog-sort"]').selectOption('recommended')
  await page.waitForTimeout(200)

  // Empty state.
  await page.locator('[data-testid="catalog-search"]').fill('zzzz-no-such-model')
  await page.waitForTimeout(250)
  const empty = await catalogSnapshot(page)
  await page.locator('[data-testid="catalog-clear"]').click()
  await page.waitForTimeout(250)
  const afterEmptyClear = await catalogSnapshot(page)

  // Compare limit: 5th product should be rejected with a message.
  for (const model of ['FW-19', 'FF-18', 'PX-200', 'VF-150']) {
    await page.locator(`[data-testid="compare-toggle-${model}"]`).click()
    await page.waitForTimeout(120)
  }
  const trayFour = await catalogSnapshot(page)
  await page.locator('[data-testid="compare-toggle-IE4-75"]').click()
  await page.waitForTimeout(200)
  const limit = await catalogSnapshot(page)

  // Reset compare and pick FW-19 + FF-18, then open the compare page.
  await page.locator('[data-testid="compare-clear"]').click()
  await page.waitForTimeout(200)
  await page.locator('[data-testid="compare-toggle-FW-19"]').click()
  await page.locator('[data-testid="compare-toggle-FF-18"]').click()
  await page.waitForTimeout(250)
  const trayTwo = await catalogSnapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'catalog-zh-compare-tray.png'), fullPage: true })
  const trayHref = await page.locator('[data-testid="compare-open"]').getAttribute('href')
  await Promise.all([
    page.waitForURL('**/zh/compare?ids=9,10'),
    page.locator('[data-testid="compare-open"]').click(),
  ])
  await page.waitForLoadState('networkidle')
  const compare = await compareSnapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'compare-zh-desktop.png'), fullPage: true })

  const checks = {
    status200: res?.status() === 200,
    initialCards: initial.cards.length === 10 && initial.countText === '找到 10 款产品',
    cardsShowPriceAndMoq:
      initial.cards.some((card) => card.model === 'FW-19' && card.text.includes('$120 – $425') && card.text.includes('起订 4 件') && card.href === '/zh/products/fw-19-forged-wheel'),
    categoriesFromPayload:
      initial.categories.length === 3 &&
      initial.categories[0].pressed === 'true' &&
      initial.categories.some((btn) => btn.testId === 'catalog-category-forged-wheels' && btn.text.includes('锻造轮毂')) &&
      initial.categories.some((btn) => btn.testId === 'catalog-category-flow-formed-wheels' && btn.text.includes('旋压轮毂')),
    facetsFromTemplate:
      initial.facetGroups.length === 11 &&
      initial.facetGroups.every((group) => Boolean(group.legend)) &&
      initial.facetGroups.find((group) => group.key === 'diameter')?.options.map((o) => o.value).sort().join(',') === '18,19' &&
      initial.facetGroups.some((group) => group.key === 'forgingProcess') &&
      initial.facetGroups.some((group) => group.key === 'flowFormingProcess'),
    searchFiltersList: search.cards.length === 1 && search.cards[0]?.model === 'FW-19' && search.countText === '找到 1 款产品',
    searchClearRestores: afterSearchClear.cards.length === 10,
    categoryFiltersList:
      forged.cards.length === 1 && forged.cards[0]?.model === 'FW-19' &&
      forged.categories.find((btn) => btn.testId === 'catalog-category-forged-wheels')?.pressed === 'true',
    categoryFacetsMatchTemplate:
      forged.facetGroups.length === 10 &&
      forged.facetGroups.some((group) => group.key === 'forgingProcess') &&
      !forged.facetGroups.some((group) => group.key === 'flowFormingProcess'),
    facetFiltersList:
      filtered.cards.length === 1 && filtered.cards[0]?.model === 'FW-19' &&
      filtered.facetGroups.find((group) => group.key === 'diameter')?.options.find((o) => o.value === '19')?.checked === true,
    clearRestoresList: cleared.cards.length === 10 && cleared.countText === '找到 10 款产品',
    sortPriceAsc: priceAsc === 'VF-150',
    sortPriceDesc: priceDesc === 'AU-80',
    sortMoqAsc: moqAsc.cards[0]?.text.includes('起订 1 件'),
    emptyState: empty.empty && empty.cards.length === 0 && empty.countText === '找到 0 款产品',
    emptyClearRestores: afterEmptyClear.cards.length === 10 && !afterEmptyClear.empty,
    compareLimit: trayFour.trayCount === '已选 4 / 4' && Boolean(limit.limitMessage?.includes('最多可对比 4 款产品')) && limit.trayCount === '已选 4 / 4',
    compareTray: trayTwo.trayCount === '已选 2 / 4' && trayHref === '/zh/compare?ids=9,10',
    comparePage:
      compare.rows === 18 && compare.differs === 16 &&
      compare.columns.some((col) => col.testId === 'compare-col-FW-19' && col.text.includes('FW-19 锻造轮毂')) &&
      compare.columns.some((col) => col.testId === 'compare-col-FF-18' && col.text.includes('FF-18 旋压轮毂')),
    compareRows:
      compare.rowMap['compare-row-diameter']?.differs === 'true' &&
      compare.rowMap['compare-row-diameter']?.text.includes('19"') &&
      compare.rowMap['compare-row-diameter']?.text.includes('18"') &&
      compare.rowMap['compare-row-moq']?.differs === 'false' &&
      compare.rowMap['compare-row-origin']?.differs === 'false' &&
      compare.rowMap['compare-row-weight']?.differs === 'true' &&
      compare.rowMap['compare-row-forgingProcess']?.text.includes('单片锻造 Monoblock') &&
      compare.rowMap['compare-row-flowFormingProcess']?.text.includes('轻量化旋压'),
    compareRfqLinks: compare.rfqLinks.includes('/zh/rfq?product=9') && compare.rfqLinks.includes('/zh/rfq?product=10'),
    noOverflow: initial.scrollWidth <= initial.innerWidth && compare.scrollWidth <= compare.innerWidth,
    ...errorChecks(errors),
  }

  record('zh-desktop', {
    checks,
    initial: { cards: initial.cards.length, facetGroups: initial.facetGroups.length },
    compare: { rows: compare.rows, differs: compare.differs },
    consoleErrors: errors.consoleErrors,
    pageErrors: errors.pageErrors,
    failedRequests: errors.failedRequests,
  })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 2. ar desktop: RTL catalog + compare
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/ar/products`, { waitUntil: 'networkidle' })
  const initial = await catalogSnapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'catalog-ar-desktop.png'), fullPage: true })

  await page.locator('[data-testid="catalog-category-forged-wheels"]').click()
  await page.waitForTimeout(250)
  const forged = await catalogSnapshot(page)

  await page.goto(`${baseURL}/ar/compare?ids=9,10`, { waitUntil: 'networkidle' })
  const compare = await compareSnapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'compare-ar-desktop.png'), fullPage: true })

  const checks = {
    status200: res?.status() === 200,
    rtl: initial.dir === 'rtl' && initial.lang === 'ar',
    arabicHeading: initial.title.includes('المنتجات'),
    cards: initial.cards.length === 10 && initial.countText?.includes('10'),
    arabicCategories: initial.categories.some((btn) => btn.testId === 'catalog-category-forged-wheels' && btn.text.includes('عجلات مطروقة')),
    arabicFacetsFromTemplate: initial.facetGroups.some((group) => group.key === 'diameter' && group.legend === 'القطر'),
    categoryFilter: forged.cards.length === 1 && forged.cards[0]?.model === 'FW-19',
    arabicCompare:
      compare.dir === 'rtl' && compare.rows === 18 && compare.differs === 16 &&
      compare.rowMap['compare-row-diameter']?.text.includes('القطر') &&
      compare.rowMap['compare-row-finish']?.text.includes('رمادي مصقول'),
    compareRfq: compare.rfqLinks.includes('/ar/rfq?product=9') && compare.rfqLinks.includes('/ar/rfq?product=10'),
    noOverflow: initial.scrollWidth <= initial.innerWidth && forged.scrollWidth <= forged.innerWidth && compare.scrollWidth <= compare.innerWidth,
    ...errorChecks(errors),
  }

  record('ar-desktop', { checks, initial: { cards: initial.cards.length }, compare: { rows: compare.rows } })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 3. th mobile: collapsed filters, scrollable compare table
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 390, height: 844 })
  const { page } = errors
  const res = await page.goto(`${baseURL}/th/products`, { waitUntil: 'networkidle' })
  const collapsed = await catalogSnapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'catalog-th-mobile.png'), fullPage: true })

  const trigger = page.locator('[data-testid="catalog-filters-collapsible"] button').first()
  await trigger.click()
  await page.waitForTimeout(400)
  const opened = await catalogSnapshot(page)
  await clickFacet(page, 'diameter', '18')
  const filtered = await catalogSnapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'catalog-th-mobile-filtered.png'), fullPage: true })

  await page.goto(`${baseURL}/th/compare?ids=9,10`, { waitUntil: 'networkidle' })
  const compare = await compareSnapshot(page)
  await page.screenshot({ path: path.join(evidenceDir, 'compare-th-mobile.png'), fullPage: true })

  const checks = {
    status200: res?.status() === 200,
    langTh: collapsed.lang === 'th',
    cards: collapsed.cards.length === 10 && collapsed.countText === 'พบ 10 รายการ',
    thaiCopy: collapsed.categories.some((btn) => btn.testId === 'catalog-category-forged-wheels' && btn.text.includes('ล้อ forged')),
    filtersCollapsedByDefault: collapsed.filtersCollapsible && !collapsed.firstFacetVisible,
    filtersExpand: opened.firstFacetVisible,
    facetFiltersList: filtered.cards.length === 1 && filtered.cards[0]?.model === 'FF-18',
    compareTable:
      compare.rows === 18 && compare.differs === 16 &&
      Boolean(compare.tableWrap && compare.tableWrap.scrollWidth > compare.tableWrap.clientWidth),
    compareRfq: compare.rfqLinks.includes('/th/rfq?product=9'),
    noOverflow: collapsed.scrollWidth <= collapsed.innerWidth && filtered.scrollWidth <= filtered.innerWidth && compare.scrollWidth <= compare.innerWidth,
    ...errorChecks(errors),
  }

  record('th-mobile', {
    checks,
    collapsed: { cards: collapsed.cards.length, filtersCollapsed: !collapsed.firstFacetVisible },
    compareWrap: compare.tableWrap,
  })
  await errors.context.close()
}

// ---------------------------------------------------------------------------
// 4. Edge cases: compare without ids / unknown ids, deeplink category
// ---------------------------------------------------------------------------
{
  const errors = await openPage({ width: 1280, height: 900 })
  const { page } = errors
  await page.goto(`${baseURL}/zh/compare`, { waitUntil: 'networkidle' })
  const emptyCompare = await compareSnapshot(page)
  await page.goto(`${baseURL}/zh/compare?ids=99999,abc`, { waitUntil: 'networkidle' })
  const invalidCompare = await compareSnapshot(page)
  const res = await page.goto(`${baseURL}/zh/products?category=flow-formed-wheels`, { waitUntil: 'networkidle' })
  const deeplink = await catalogSnapshot(page)

  const checks = {
    status200: res?.status() === 200,
    emptyCompare: emptyCompare.empty && emptyCompare.rows === 0,
    invalidIdsGraceful: invalidCompare.empty && invalidCompare.rows === 0,
    categoryDeeplink:
      deeplink.cards.length === 1 && deeplink.cards[0]?.model === 'FF-18' &&
      deeplink.categories.find((btn) => btn.testId === 'catalog-category-flow-formed-wheels')?.pressed === 'true',
    ...errorChecks(errors),
  }

  record('edge-cases', { checks })
  await errors.context.close()
}

await browser.close()
report.failed = failed
await fs.writeFile(path.join(evidenceDir, 'verify-catalog.json'), JSON.stringify(report, null, 2))
console.log(`\nOverall: ${failed ? 'FAIL' : 'PASS'}`)
if (failed) process.exit(1)
