import type { Payload } from 'payload'
import type { Inquiry } from '@/payload-types'
import { renderInquiryPdf, type PdfLine } from './renderInquiryPdf'
import { mailProvider } from '@/utilities/inquiryEmail'

const copy = {
  zh: [
    '已收到您的询价',
    '感谢您提交询价。随信附上您的询价单 PDF，方便核对和留存。我们的团队会另行确认价格与交期。',
  ],
  en: [
    'We received your inquiry',
    'Thank you for your inquiry. A PDF copy of your request is attached for your records. Our team will confirm pricing and lead times separately.',
  ],
  th: [
    'เราได้รับคำขอใบเสนอราคาของคุณแล้ว',
    'ขอบคุณสำหรับคำขอของคุณ เราแนบสำเนาคำขอเป็น PDF มาให้ตรวจสอบ ทีมงานจะติดต่อกลับเพื่อยืนยันราคาและระยะเวลาจัดส่ง',
  ],
  ar: [
    'تم استلام طلب عرض السعر',
    'شكرًا لتواصلكم. أرفقنا نسخة من طلبكم بصيغة PDF للمراجعة. سيتواصل معكم فريقنا لتأكيد الأسعار وموعد التسليم.',
  ],
}

export async function sendCustomerReceipt(payload: Payload, inquiry: Inquiry, lines: PdfLine[]) {
  let customerReceipt: Inquiry['customerReceipt'] = 'failed'
  try {
    const settings = await payload.findGlobal({ slug: 'inquiry-notifications', depth: 0 })
    if (!mailProvider || settings.sendCustomerReceipt === false) customerReceipt = 'disabled'
    else {
      // Bound automatic replies to a single address without dropping the underlying inquiries.
      const { totalDocs } = await payload.count({
        collection: 'inquiries',
        where: {
          and: [
            { email: { equals: inquiry.email } },
            { createdAt: { greater_than: new Date(Date.now() - 3600000).toISOString() } },
            { id: { less_than: inquiry.id } },
            { customerReceipt: { in: ['sent', 'pending'] } },
          ],
        },
      })
      if (totalDocs >= 5) customerReceipt = 'limited'
      else {
        const ref = 'RFQ-' + String(inquiry.id).padStart(4, '0')
        const [title, text] = copy[inquiry.locale]
        customerReceipt = 'pdf_failed'
        const pdf = await renderInquiryPdf(
          payload,
          inquiry.locale,
          lines,
          inquiry,
          ref,
          inquiry.createdAt.slice(0, 10),
        )
        customerReceipt = 'failed'
        await payload.sendEmail({
          to: inquiry.email,
          subject: title + ' · ' + ref,
          text: title + ' · ' + ref + '\n\n' + text,
          attachments: [
            {
              filename: ref + '.pdf',
              content: pdf.toString('base64'),
              encoding: 'base64',
              contentType: 'application/pdf',
            },
          ],
        })
        customerReceipt = 'sent'
      }
    }
  } catch {
    payload.logger.error('RFQ #' + inquiry.id + ' customer receipt: ' + customerReceipt)
  }
  try {
    await payload.update({
      collection: 'inquiries',
      id: inquiry.id,
      data: { customerReceipt },
      depth: 0,
    })
  } catch {
    payload.logger.error('RFQ #' + inquiry.id + ' receipt status update failed')
  }
}
