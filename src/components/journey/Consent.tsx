'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Card } from '@astryxdesign/core/Card'
import { Button } from '@astryxdesign/core/Button'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { normalizeLocale } from '@/utilities/locales'
import { decide, preference, record } from './session'

const copy = {
  en: [
    'May we include how you found us, pages viewed and basket additions with your quote request? This tab only.',
    'Allow',
    'No thanks',
    'Stop sharing and clear visit history',
  ],
  zh: [
    '是否允许在提交询盘时附上本次访问来源、浏览页面和加入询价篮的记录？仅限当前标签页。',
    '允许',
    '不用了',
    '停止分享并清除本次浏览记录',
  ],
  th: [
    'เมื่อส่งคำขอราคา อนุญาตให้แนบแหล่งที่มา หน้าที่ดู และการเพิ่มสินค้าในตะกร้าของแท็บนี้หรือไม่',
    'อนุญาต',
    'ไม่อนุญาต',
    'หยุดแชร์และล้างประวัติการเข้าชม',
  ],
  ar: [
    'هل تسمح بإرفاق مصدر الزيارة والصفحات التي شاهدتها وما أضفته إلى السلة مع طلب عرض السعر؟ لعلامة التبويب هذه فقط.',
    'أوافق',
    'لا شكرًا',
    'إيقاف المشاركة ومسح سجل الزيارة',
  ],
}
function useChoice() {
  const [choice, set] = useState<string | null>('loading')
  useEffect(() => {
    const sync = () => set(preference())
    sync()
    window.addEventListener('journey-choice', sync)
    return () => window.removeEventListener('journey-choice', sync)
  }, [])
  return choice
}
export function Consent() {
  const path = usePathname()
  const choice = useChoice()
  useEffect(() => {
    record()
  }, [path])
  if (choice !== null) return null
  const [intro, yes, no] = copy[normalizeLocale(path.split('/')[1])]
  return (
    <aside className="fixed bottom-4 start-4 end-4 z-40 max-w-md" data-testid="visit-choice">
      <Card elevation="med" padding={4}>
        <VStack gap={3}>
          <p className="text-sm">{intro}</p>
          <HStack gap={2}>
            <Button
              size="sm"
              variant="secondary"
              label={yes}
              onClick={() => decide(true)}
              data-testid="allow-visit"
            />
            <Button
              size="sm"
              variant="secondary"
              label={no}
              onClick={() => decide(false)}
              data-testid="deny-visit"
            />
          </HStack>
        </VStack>
      </Card>
    </aside>
  )
}
export function Withdraw({ locale }: { locale: string }) {
  const choice = useChoice()
  return choice === 'yes' ? (
    <button type="button" className="text-sm underline" onClick={() => decide(false)}>
      {copy[normalizeLocale(locale)][3]}
    </button>
  ) : null
}
