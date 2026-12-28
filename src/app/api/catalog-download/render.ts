import type { Product } from '@/payload-types'
import { dirOf, type Locale } from '@/utilities/locales'
import { skuSummary } from '@/domain/procurement/wheelSku'
import { printDocument } from '../rfq/renderInquiryPdf'
import sharp from 'sharp'
import { basename, join } from 'node:path'

const esc = (s?: string | null) =>
  (s || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
async function photo(p: Product) {
  const media = p.image
  if (!media || typeof media !== 'object') return ''
  const file = media.sizes?.small?.filename || media.filename
  if (!file || basename(file) !== file || !media.mimeType?.startsWith('image/')) return ''
  try {
    const jpg = await sharp(join(process.cwd(), 'public/media', file))
      .resize(380, 300, { fit: 'cover' })
      .jpeg({ quality: 85 })
      .toBuffer()
    return '<img alt="" src="data:image/jpeg;base64,' + jpg.toString('base64') + '">'
  } catch {
    return ''
  }
}
export async function renderCatalog(
  products: Product[],
  locale: Locale,
  title: string,
  brand: string,
  email: string,
) {
  const parts: string[] = []
  for (const p of products) {
    const skus = p.skus?.filter((s) => s.available) || []
    const image = await photo(p)
    for (let i = 0; i < Math.max(skus.length, 1); i += 5) {
      const rows = skus.slice(i, i + 5)
      parts.push(`<article><header>${image}<section><bdi>${esc(p.model)}</bdi><h2>${esc(p.name)}</h2>
 <p>MOQ · ${p.moq || 1} &nbsp; ${esc(p.leadTime)}</p></section></header>
 ${rows.length ? '<table>' + rows.map((row) => '<tr><th dir="ltr">' + esc(row.code) + '</th><td dir="ltr">' + esc(skuSummary(row, locale)) + '</td></tr>').join('') + '</table>' : '<p>' + esc(p.description?.slice(0, 320)) + '</p>'}</article>`)
    }
  }
  const html = `<!doctype html><html lang="${locale}" dir="${dirOf(locale)}"><meta charset="utf-8"><style>
 @page{size:A4;margin:16mm 17mm 20mm}
 body{font:10pt/1.4 Arial,sans-serif;color:#152a37;margin:0;overflow-wrap:anywhere}
 main,header{display:flex;align-items:center;gap:14pt}main{border-top:4pt solid #146b70;padding-top:10pt;justify-content:space-between}
 h1{font-size:24pt;margin:14pt 0 8pt}h2{font-size:15pt;margin:3pt 0}p{margin:4pt 0;color:#425963}
 article{break-inside:avoid;border-top:1pt solid #b8cfce;padding:13pt 0}img{width:96pt;height:76pt;object-fit:cover}
 bdi,main{color:#146b70;font-weight:700}table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:9pt}
 th,td{padding:6pt;text-align:start;border-bottom:1pt solid #d7e1e5;font-size:9pt}th{width:30%;background:#eef6f6}
 </style><body><main><b>${esc(brand)}</b><bdi>${esc(email)} · ${new Date().toISOString().slice(0, 10)}</bdi></main><h1>${esc(title)}</h1>${parts.join('')}</body></html>`
  return printDocument(html, 'CATALOG')
}
