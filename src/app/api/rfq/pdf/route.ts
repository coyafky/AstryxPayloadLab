import config from '@payload-config'
import { getPayload } from 'payload'
import { normalizeLocale } from '@/utilities/locales'
import { resolveItems } from '@/server/procurement/resolveItems'
import { pdfBusy, renderInquiryPdf } from '../renderInquiryPdf'

export const runtime = 'nodejs'
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (!body || !Array.isArray(body.items))
    return Response.json({ error: 'invalid_items' }, { status: 400 })
  const locale = normalizeLocale(body.locale)
  const payload = await getPayload({ config })
  const lines = await resolveItems(payload, body.items)
  if (!lines) return Response.json({ error: 'invalid_items' }, { status: 400 })
  if (pdfBusy()) return Response.json({ error: 'busy' }, { status: 429 })
  const date = new Date().toISOString().slice(0, 10)
  try {
    const bytes = await renderInquiryPdf(payload, locale, lines, body, 'RFQ', date)
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="RFQ-' + date + '.pdf"',
        'Cache-Control': 'private, no-store',
      },
    })
  } catch (error) {
    console.error('RFQ PDF rendering failed', error instanceof Error ? error.name : 'unknown')
    return Response.json({ error: 'pdf_unavailable' }, { status: 503 })
  }
}
