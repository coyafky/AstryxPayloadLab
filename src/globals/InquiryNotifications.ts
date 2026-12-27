import { adminLabel } from '@/utilities/adminLabels'
import type { GlobalConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { mailProvider } from '@/utilities/inquiryEmail'

export const InquiryNotifications: GlobalConfig = {
  slug: 'inquiry-notifications',
  label: adminLabel('询盘通知', 'Inquiry alerts', 'แจ้งเตือนคำขอราคา', 'إشعارات الاستفسارات'),
  access: { read: authenticated, update: authenticated },
  fields: [
    {
      name: 'recipient',
      type: 'email',
      label: '销售团队收件邮箱',
      admin: {
        description: mailProvider
          ? '当前发信服务为 ' +
            mailProvider +
            '。保存后，新询盘将发送到此地址。清空可停止邮件通知。'
          : '暂时仅在后台提醒。请在服务端配置 RESEND_API_KEY 和 RESEND_FROM（或 SMTP），重启后生效。',
      },
    },
    {
      name: 'sendCustomerReceipt',
      type: 'checkbox',
      defaultValue: true,
      label: '向客户发送询盘确认邮件（附 PDF）',
      admin: {
        description: '仅对新提交的询盘生效。按提交语言发送至客户填写的邮箱，独立于销售通知。',
      },
    },
  ],
}
