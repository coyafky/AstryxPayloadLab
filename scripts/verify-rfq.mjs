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
const stamp = Date.now()

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const api = await request.newContext({ baseURL })

// Login to Payload admin API for verifying inquiries.
const loginRes = await api.post('/api/users/login', {
  data: { email: labEmail, password: labPassword },
})
report.api.login = loginRes.status() === 200
if (!report.api.login) failed = true

// Validation responses.
const invalidRes = await api.post('/api/rfq', {
  data: { name: '', email: 'bad', message: 'hi' },
})
const invalidBody = await invalidRes.json().catch(() => null)
report.api.invalidRejected = invalidRes.status() === 400 && invalidBody?.ok === false
if (!report.api.invalidRejected) failed = true

const honeypotRes = await api.post('/api/rfq', {
  data: {
    name: 'Bot',
    email: 'bot@example.com',
    message: 'This should be ignored by the honeypot check.',
    website: 'https://spam.example',
  },
})
const honeypotBody = await honeypotRes.json().catch(() => null)
report.api.honeypotIgnored = honeypotRes.status() === 200 && honeypotBody?.reference === 'RFQ-0000'
if (!report.api.honeypotIgnored) failed = true

async function findInquiryByEmail(email, locale) {
  const res = await api.get(
    `/api/inquiries?where[email][equals]=${encodeURIComponent(email)}&limit=1&depth=1&locale=${locale}`,
  )
  const data = await res.json()
  return data?.docs?.[0] ?? null
}

async function localizedProductName(id, locale) {
  const res = await api.get(`/api/products/${id}?locale=${locale}&depth=0`)
  if (!res.ok()) return null
  const data = await res.json()
  return data?.name ?? null
}

const flows = [
  {
    key: 'zh-desktop',
    locale: 'zh',
    viewport: { width: 1280, height: 900 },
    expectedDir: 'rtl' === 'x' ? 'x' : 'ltr',
    productName: 'Astryx × Payload 入门套装',
    email: `buyer-zh-${stamp}@example.com`,
    name: '张伟（演示询盘）',
    company: '宁波示例贸易有限公司',
    phone: '+86 138 0000 0000',
    country: 'Germany',
    quantity: '500',
    message: '请报 500 套的价格，需要定制 Logo 包装，交期希望 30 天内。',
    expectedMessageStart: '请报 500 套',
  },
  {
    key: 'ar-mobile',
    locale: 'ar',
    viewport: { width: 390, height: 844 },
    expectedDir: 'rtl',
    productName: 'Astryx × حزمة بداية Payload',
    email: `buyer-ar-${stamp}@example.com`,
    name: 'أحمد (استفسار تجريبي)',
    company: 'شركة تجارة تجريبية',
    phone: '+971 50 000 0000',
    country: 'United Arab Emirates',
    quantity: '1000',
    message: 'نرجو إرسال عرض سعر لـ 1000 قطعة مع تغليف مخصص وشعار الشركة.',
    expectedMessageStart: 'نرجو إرسال',
  },
]

for (const flow of flows) {
  const context = await browser.newContext({
    viewport: flow.viewport,
    deviceScaleFactor: 1,
  })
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

  // 1. Start at localized lab page, click product-context CTA
  const labResponse = await page.goto(`${baseURL}/${flow.locale}/astryx-lab`, {
    waitUntil: 'networkidle',
  })
  const cta = page.locator('[data-testid="request-quote"]')
  const ctaCount = await cta.count()
  const ctaHref = ctaCount ? await cta.first().getAttribute('href') : null
  if (ctaCount) {
    await Promise.all([
      page.waitForURL(`**/${flow.locale}/rfq?product=1`),
      cta.first().click(),
    ])
  }
  await page.waitForLoadState('networkidle')

  const contextName = await page.locator('[data-testid="rfq-product-name"]').textContent().catch(() => null)
  const htmlDir = await page.evaluate(() => document.documentElement.dir)
  const htmlLang = await page.evaluate(() => document.documentElement.lang)

  // 2. Fill the form using Astryx inputs
  await page.locator('input[name="name"]').fill(flow.name)
  await page.locator('input[name="company"]').fill(flow.company)
  await page.locator('input[name="email"]').fill(flow.email)
  await page.locator('input[name="phone"]').fill(flow.phone)
  await page.locator('input[name="country"]').fill(flow.country)
  const qty = page.locator('input[name="quantity"]')
  await qty.fill(flow.quantity)
  await qty.press('Tab')
  await page.locator('textarea[name="message"]').fill(flow.message)

  const errorVisibleBeforeSubmit = await page.locator('[data-testid="rfq-error"]').count()

  const beforeSubmit = await page.evaluate(() => ({
    docScrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
    viewportWidth: window.innerWidth,
  }))

  await page.screenshot({
    path: path.join(evidenceDir, `rfq-${flow.key}-form.png`),
    fullPage: false,
  })

  await page.locator('[data-testid="rfq-submit"]').click()
  await page.waitForSelector('[data-testid="rfq-success"]', { timeout: 15000 })
  const reference = (await page.locator('[data-testid="rfq-reference"]').textContent())?.trim()
  const successText = await page.locator('[data-testid="rfq-success"]').innerText()
  const afterState = await page.evaluate(() => ({
    docScrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
    viewportWidth: window.innerWidth,
    dir: document.documentElement.dir,
    lang: document.documentElement.lang,
  }))

  await page.screenshot({
    path: path.join(evidenceDir, `rfq-${flow.key}-success.png`),
    fullPage: false,
  })

  // 3. Verify the stored record in Payload
  const inquiry = await findInquiryByEmail(flow.email, flow.locale)
  const productRel = inquiry?.product
  const productId = productRel && typeof productRel === 'object' ? productRel.id : productRel
  const productName = productId ? await localizedProductName(productId, flow.locale) : null

  const inquiryCheck = {
    found: Boolean(inquiry),
    name: inquiry?.name === flow.name,
    company: inquiry?.company === flow.company,
    email: inquiry?.email === flow.email,
    phone: inquiry?.phone === flow.phone,
    country: inquiry?.country === flow.country,
    quantity: inquiry?.quantity === Number(flow.quantity),
    message: typeof inquiry?.message === 'string' && inquiry.message.startsWith(flow.expectedMessageStart),
    locale: inquiry?.locale === flow.locale,
    status: inquiry?.status === 'new',
    productLinked: productId === 1 && productName === flow.productName,
    sourcePath: typeof inquiry?.sourcePath === 'string' && inquiry.sourcePath.includes(`/${flow.locale}/rfq`),
  }

  const checks = {
    labStatus200: labResponse?.status() === 200,
    ctaFound: ctaCount === 1,
    ctaHrefHasLocaleAndProduct: ctaHref === `/${flow.locale}/rfq?product=1`,
    productContextRendered: contextName?.trim() === flow.productName,
    htmlLang: htmlLang === flow.locale,
    htmlDir: htmlDir === flow.expectedDir,
    noOverflowBefore: beforeSubmit.docScrollWidth <= beforeSubmit.viewportWidth,
    noOverflowAfter: afterState.docScrollWidth <= afterState.viewportWidth,
    noErrorBeforeSubmit: errorVisibleBeforeSubmit === 0,
    submittedSuccessfully: Boolean(reference && reference.startsWith('RFQ-')),
    successReferenceShown: successText.includes(reference ?? '__missing__'),
    noConsoleErrors: consoleErrors.length === 0,
    noPageErrors: pageErrors.length === 0,
    noFailedRequests: failedRequests.length === 0,
    storedInPayload: Object.values(inquiryCheck).every(Boolean),
  }
  const pass = Object.values(checks).every(Boolean)
  if (!pass) failed = true

  report.flows[flow.key] = {
    locale: flow.locale,
    viewport: flow.viewport,
    reference,
    productContextText: contextName,
    htmlLang,
    htmlDir,
    beforeSubmit,
    afterState,
    checks,
    inquiryCheck,
    inquiryId: inquiry?.id ?? null,
    consoleErrors,
    pageErrors,
    failedRequests,
  }
  await context.close()
}

// General inquiry page (no product context) smoke check
{
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await context.newPage()
  const res = await page.goto(`${baseURL}/en/rfq`, { waitUntil: 'networkidle' })
  const text = await page.locator('body').innerText()
  const noProductContext = !(await page.locator('[data-testid="rfq-product-name"]').count())
  const checks = {
    status200: res?.status() === 200,
    generalInquiryShown: text.includes('General inquiry'),
    noProductContext,
    formPresent: (await page.locator('[data-testid="rfq-form"]').count()) === 1,
  }
  if (!Object.values(checks).every(Boolean)) failed = true
  report.flows['en-general'] = { checks }
  await page.screenshot({ path: path.join(evidenceDir, 'rfq-en-general.png'), fullPage: false })
  await context.close()
}

await api.dispose()
await browser.close()
await fs.writeFile(path.join(evidenceDir, 'verify-rfq.json'), JSON.stringify(report, null, 2))
console.log(
  JSON.stringify(
    {
      api: report.api,
      flows: Object.fromEntries(
        Object.entries(report.flows).map(([k, v]) => [
          k,
          { pass: Object.values(v.checks).every(Boolean), checks: v.checks, inquiryCheck: v.inquiryCheck, reference: v.reference },
        ]),
      ),
    },
    null,
    2,
  ),
)
process.exit(failed ? 1 : 0)
