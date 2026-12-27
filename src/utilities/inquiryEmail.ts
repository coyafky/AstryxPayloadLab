import { resendAdapter } from '@payloadcms/email-resend'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import type { Payload } from 'payload'
import type { Inquiry } from '@/payload-types'
import { getServerSideURL } from './getURL'

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env
const port = Number(SMTP_PORT || 587)
const smtpReady = Boolean(
  SMTP_HOST &&
  SMTP_FROM &&
  Number.isInteger(port) &&
  port > 0 &&
  port <= 65535 &&
  Boolean(SMTP_USER) === Boolean(SMTP_PASS),
)
const apiKey = process.env.RESEND_API_KEY?.trim()
const from = process.env.RESEND_FROM?.trim()
const resend =
  apiKey && from
    ? resendAdapter({ apiKey, defaultFromAddress: from, defaultFromName: 'RFQ' })
    : undefined
export const mailProvider = resend ? 'Resend' : smtpReady ? 'SMTP' : undefined
export const mailAdapter =
  resend ??
  (smtpReady
    ? nodemailerAdapter({
        defaultFromAddress: SMTP_FROM!,
        defaultFromName: 'RFQ',
        skipVerify: true,
        transportOptions: {
          host: SMTP_HOST,
          port,
          secure: port === 465,
          requireTLS: port !== 465 && SMTP_HOST !== '127.0.0.1' && SMTP_HOST !== 'localhost',
          auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
          connectionTimeout: 8000,
          greetingTimeout: 8000,
          socketTimeout: 15000,
        },
      })
    : undefined)

export async function notifyInquiry(payload: Payload, inquiry: Inquiry) {
  let notification: Inquiry['notification'] = 'failed'
  try {
    const { recipient } = await payload.findGlobal({ slug: 'inquiry-notifications', depth: 0 })
    if (!mailProvider || !recipient) notification = 'disabled'
    else {
      const reference = 'RFQ-' + String(inquiry.id).padStart(4, '0')
      const product = inquiry.product
      const lines =
        inquiry.items?.map((i) =>
          [i.model, i.sku, i.name, i.specification, '× ' + i.quantity].filter(Boolean).join(' · '),
        ) || []
      if (product) lines.push(typeof product === 'object' ? product.name : '产品 #' + product)
      await payload.sendEmail({
        to: recipient,
        replyTo: inquiry.email,
        subject: '新询盘 · ' + reference,
        text: [
          '新询盘 ' + reference,
          getServerSideURL() + '/admin/collections/inquiries/' + inquiry.id,
          '',
          [inquiry.name, inquiry.company, inquiry.country].filter(Boolean).join(' · '),
          inquiry.email,
          inquiry.phone || '',
          '总数量：' + (inquiry.quantity ?? '待确认'),
          ...lines,
          '',
          '客户留言',
          inquiry.message,
        ].join('\n'),
      })
      notification = 'sent'
    }
  } catch {
    payload.logger.error(
      'RFQ #' +
        inquiry.id +
        ' notification failed. Check ' +
        mailProvider +
        ' and recipient settings.',
    )
  }
  try {
    await payload.update({
      collection: 'inquiries',
      id: inquiry.id,
      data: { notification },
      depth: 0,
    })
  } catch {
    payload.logger.error('RFQ #' + inquiry.id + ' notification status could not be saved.')
  }
}
