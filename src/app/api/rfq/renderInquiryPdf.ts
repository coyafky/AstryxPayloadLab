import type { Payload } from 'payload'
import type { Locale } from '@/utilities/locales'
import { dirOf } from '@/utilities/locales'
import { chromium } from 'playwright-core'
import { basketCopy } from '@/domain/procurement/basketCopy'
import { total } from '@/domain/procurement/basket'

export type PdfLine = {
  sku?: string | null
  name: string
  model?: string | null
  specification?: string | null
  quantity?: number | null
}
type Buyer = {
  name?: unknown
  email?: unknown
  phone?: unknown
  country?: unknown
  company?: unknown
  message?: unknown
}

function escape(value: unknown) {
  return typeof value === 'string'
    ? value.slice(0, 5000).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    : ''
}

let queue = Promise.resolve()
let pending = 0
export function pdfBusy() {
  return pending > 0
}
export function renderInquiryPdf(
  payload: Payload,
  locale: Locale,
  lines: PdfLine[],
  body: Buyer,
  reference = 'RFQ',
  date = new Date().toISOString().slice(0, 10),
) {
  pending++
  const result = queue.then(() => printPdf(payload, locale, lines, body, reference, date))
  queue = result.then(
    () => {},
    () => {},
  )
  return result.finally(() => {
    pending--
  })
}
async function printPdf(
  payload: Payload,
  locale: Locale,
  lines: PdfLine[],
  body: Buyer,
  reference: string,
  date: string,
) {
  const t = basketCopy[locale]
  const settings = await payload.findGlobal({
    slug: 'site-settings',
    locale,
    depth: 0,
    overrideAccess: false,
  })
  const contact = [body.company, body.name, body.email, body.phone, body.country]
    .map(escape)
    .filter(Boolean)
    .join('   ·   ')
  const html = `<!doctype html><html lang="${locale}" dir="${dirOf(locale)}"><meta charset="utf-8">
 <style>
 @page{size:A4;margin:19mm 17mm 22mm}
 body{font:11pt/1.55 Arial,sans-serif;color:#152a37;margin:0;overflow-wrap:anywhere}
 header,section{display:flex;align-items:center;justify-content:space-between;gap:1em}
 header{border-top:4pt solid #146b70;padding-top:12pt;color:#146b70}
 h1{font-size:26pt;margin:22pt 0 4pt}small,aside{color:#506572;font-size:10pt}
 section{margin:18pt 0;background:#eff6f6;padding:12pt 16pt;break-inside:avoid}
 strong{font-size:16pt;margin-inline-start:8pt}
 table{width:100%;border-collapse:collapse;table-layout:fixed}
 th{background:#193947;color:white;text-align:start;font-weight:normal}
 td,th{padding:9pt;vertical-align:top}td{border-bottom:1pt solid #d7e1e5}
 td:last-child,th:last-child{text-align:end;width:20%}th:first-child{width:7%}
 tr{break-inside:avoid}b,small{display:block}b{margin-bottom:2pt}
 article{margin-top:20pt;white-space:pre-wrap}article b{color:#146b70;break-after:avoid}
 </style><body>
 <header><b>${escape(settings.company || settings.brand)}</b><bdi>${escape(reference)} &nbsp; / &nbsp; ${date}</bdi></header>
 <h1>${t.doc}</h1><aside>${t.note}</aside>
 ${
   lines.length
     ? `<section><span>${t.lines}<strong>${lines.length}</strong></span><span>${t.total}<strong>${lines.some((line) => line.quantity == null) ? '—' : total(lines.map((line) => ({ quantity: line.quantity ?? 0 })))}</strong></span></section>
 <table><thead><tr><th>#</th><th>${t.detail}</th><th>${t.qty}</th></tr></thead><tbody>
 ${lines.map((line, i) => `<tr><td>${String(i + 1).padStart(2, '0')}</td><td><b dir="auto">${escape(line.name)}</b><small dir="auto">${escape(line.model)}${line.sku ? ' · SKU ' + escape(line.sku) : ''}</small><small dir="auto">${escape(line.specification) || t.pending}</small></td><td><b>${line.quantity ?? '—'}</b></td></tr>`).join('')}
 </tbody></table>`
     : ''
 }
 ${contact || body.message ? `<article><b>${t.contact}</b>${contact}\n${escape(body.message)}</article>` : ''}
 </body></html>`
  return printDocument(html, 'RFQ')
}

export async function printDocument(html: string, label: 'RFQ' | 'CATALOG') {
  const browser = await chromium.launch({
    ...(process.env.RFQ_CHROME_PATH
      ? { executablePath: process.env.RFQ_CHROME_PATH }
      : { channel: 'chrome' }),
    headless: true,
  })
  try {
    const page = await browser.newPage({ javaScriptEnabled: false, offline: true })
    await page.setContent(html)
    const bytes = await page.pdf({
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate:
        '<div style="font:9pt Arial;color:#506572;width:100%;text-align:center">' +
        label +
        ' &nbsp; · &nbsp; <span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    })
    return bytes
  } finally {
    await browser.close()
  }
}
