'use client'
import { toast, useTranslation } from '@payloadcms/ui'
import Link from 'next/link'
import { useEffect, useState } from 'react'

const labels = {
  zh: { received: '收到新询盘', view: '查看', inbox: '询盘收件箱', pending: '待处理询盘' },
  en: { received: 'New inquiry', view: 'View', inbox: 'Inquiry inbox', pending: 'New inquiries' },
  th: { received: 'คำขอราคาใหม่', view: 'ดู', inbox: 'กล่องคำขอราคา', pending: 'รอดำเนินการ' },
  ar: { received: 'طلب جديد', view: 'عرض', inbox: 'صندوق الطلبات', pending: 'طلبات جديدة' },
}
const inbox = '/admin/collections/inquiries?where[status][equals]=new&sort=-createdAt'
export default function InquiryAlerts() {
  const { i18n } = useTranslation()
  const copy = labels[i18n.language as keyof typeof labels] ?? labels.zh
  const [count, setCount] = useState<number | null>(null)
  useEffect(() => {
    let latest: number | undefined
    let active = true
    let busy = false
    async function check() {
      if (document.hidden || busy) return
      busy = true
      try {
        const response = await fetch(
          '/api/inquiries?where[status][equals]=new&sort=-id&depth=0&limit=1&select[id]=true',
          { cache: 'no-store' },
        )
        if (!response.ok) throw new Error()
        const { totalDocs, docs } = await response.json()
        if (!active) return
        const id = docs[0]?.id ?? 0
        if (latest !== undefined && id > latest) {
          toast.info(copy.received + ' RFQ-' + String(id).padStart(4, '0'), {
            duration: 10000,
            action: {
              label: copy.view,
              onClick: () => window.location.assign('/admin/collections/inquiries/' + id),
            },
          })
        }
        latest = Math.max(latest ?? 0, id)
        setCount(totalDocs)
      } catch {
        if (active) setCount(null)
      } finally {
        busy = false
      }
    }
    void check()
    const timer = setInterval(check, 15000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      active = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [copy])
  return (
    <Link href={inbox} aria-live="polite" title={copy.pending}>
      {count === null ? copy.inbox : copy.pending + ' · ' + count}
    </Link>
  )
}
