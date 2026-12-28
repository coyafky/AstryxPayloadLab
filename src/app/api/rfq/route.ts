import { attribution } from './journey'
import { safePath } from '@/domain/journey'
import { sendCustomerReceipt } from './customerReceipt'
import type { PdfLine } from './renderInquiryPdf'
import { z } from 'zod'
import { notifyInquiry, mailProvider } from '@/utilities/inquiryEmail'
import { resolveItems } from '@/server/procurement/resolveItems'
import { total } from '@/domain/procurement/basket'
import config from '@payload-config'
import { after, NextResponse } from 'next/server'
import { getPayload } from 'payload'

const ALLOWED_LOCALES = ['en', 'zh', 'th', 'ar'] as const
type Locale = (typeof ALLOWED_LOCALES)[number]

function text(value: unknown, maxLength = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 })
  }
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 })
  }

  // Honeypot: silently accept without creating a record.
  if (text(body.website)) {
    return NextResponse.json({ ok: true, reference: 'RFQ-0000' })
  }

  const name = text(body.name, 200)
  const email = text(body.email, 320).toLowerCase()
  const message = text(body.message, 5000)
  if (!name || !email || message.length < 10) {
    return NextResponse.json({ ok: false, error: 'validation_failed' }, { status: 400 })
  }
  if (!z.email().safeParse(email).success) {
    return NextResponse.json({ ok: false, error: 'invalid_email' }, { status: 400 })
  }

  const rawLocale = text(body.locale, 8)
  const locale: Locale = (ALLOWED_LOCALES as readonly string[]).includes(rawLocale)
    ? (rawLocale as Locale)
    : 'en'

  let quantity: number | undefined
  if (body.quantity !== undefined && body.quantity !== null && body.quantity !== '') {
    const parsed = Number(body.quantity)
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1_000_000_000) {
      return NextResponse.json({ ok: false, error: 'invalid_quantity' }, { status: 400 })
    }
    quantity = parsed
  }

  const payload = await getPayload({ config })

  const items = body.items === undefined ? undefined : await resolveItems(payload, body.items)
  if (items === null || (items && body.productId != null)) {
    return NextResponse.json({ ok: false, error: 'invalid_items' }, { status: 400 })
  }
  const lines: PdfLine[] = items ?? []
  let productId: number | undefined
  if (body.productId !== undefined && body.productId !== null && body.productId !== '') {
    const parsed = Number(body.productId)
    if (!Number.isInteger(parsed) || parsed <= 0) {
      return NextResponse.json({ ok: false, error: 'invalid_product' }, { status: 400 })
    }
    const product = await payload.find({
      collection: 'products',
      where: { id: { equals: parsed } },
      locale,
      overrideAccess: false,
      limit: 1,
      depth: 0,
    })
    if (!product.docs[0]) {
      return NextResponse.json({ ok: false, error: 'product_not_found' }, { status: 400 })
    }
    if (product.docs[0].skus?.length)
      return NextResponse.json({ ok: false, error: 'invalid_items' }, { status: 400 })
    lines.push({ name: product.docs[0].name, model: product.docs[0].model, quantity })
    productId = parsed
  }

  try {
    const inquiry = await payload.create({
      collection: 'inquiries',
      data: {
        name,
        company: text(body.company, 200) || undefined,
        email,
        phone: text(body.phone, 100) || undefined,
        country: text(body.country, 120) || undefined,
        quantity: items ? total(items) : quantity,
        items,
        message,
        product: productId,
        locale,
        sourcePath: safePath(body.sourcePath) || undefined,
        ...(await attribution(payload,body.visit)),
        status: 'new',
        customerReceipt: mailProvider ? 'pending' : 'disabled',
        notification: mailProvider ? 'pending' : 'disabled',
      },
    })
    if (mailProvider)
      after(async () => {
        await Promise.allSettled([
          notifyInquiry(payload, inquiry),
          sendCustomerReceipt(payload, inquiry, lines),
        ])
      })
    return NextResponse.json(
      {
        ok: true,
        id: inquiry.id,
        reference: `RFQ-${String(inquiry.id).padStart(4, '0')}`,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error('[rfq] failed to create inquiry', error)
    return NextResponse.json({ ok: false, error: 'server_error' }, { status: 500 })
  }
}
