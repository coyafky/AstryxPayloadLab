'use client'

import { useEffect, useState } from 'react'

import type { Locale } from '@/utilities/locales'

type InstallEvent = Event & {
  prompt: () => Promise<void>
  userChoice?: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const copy: Record<Locale, { label: string; hint: string; dismiss: string }> = {
  zh: { label: '添加到主屏幕', hint: '下次采购更快打开', dismiss: '暂不安装' },
  en: { label: 'Add to home screen', hint: 'Open faster on your next visit', dismiss: 'Not now' },
  th: { label: 'เพิ่มไปยังหน้าจอหลัก', hint: 'เปิดได้เร็วขึ้นในครั้งถัดไป', dismiss: 'ไม่ใช่ตอนนี้' },
  ar: {
    label: 'إضافة إلى الشاشة الرئيسية',
    hint: 'افتح أسرع في زيارتك القادمة',
    dismiss: 'ليس الآن',
  },
}

export function InstallPrompt({ locale }: { locale: Locale }) {
  const [event, setEvent] = useState<InstallEvent | null>(null)
  const [visible, setVisible] = useState(false)
  const t = copy[locale]

  useEffect(() => {
    if (matchMedia('(display-mode: standalone)').matches) return
    try {
      if (sessionStorage.getItem('meridian.install.dismissed') === '1') return
    } catch {}
    const capture = (e: Event) => {
      e.preventDefault()
      setEvent(e as InstallEvent)
      setVisible(true)
    }
    window.addEventListener('beforeinstallprompt', capture)
    return () => window.removeEventListener('beforeinstallprompt', capture)
  }, [])

  useEffect(() => {
    const installed = () => setVisible(false)
    window.addEventListener('appinstalled', installed)
    return () => window.removeEventListener('appinstalled', installed)
  }, [])

  if (!visible || !event) return null

  const dismiss = () => {
    setVisible(false)
    setEvent(null)
    try {
      sessionStorage.setItem('meridian.install.dismissed', '1')
    } catch {}
  }

  return (
    <aside
      data-testid="install-prompt"
      className="install-prompt fixed end-4 z-40 grid max-w-xs gap-2 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xl"
      aria-label={t.label}
    >
      <strong className="text-sm text-neutral-950">{t.label}</strong>
      <p className="text-xs text-neutral-600">{t.hint}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white"
          onClick={async () => {
            try {
              await event.prompt()
              await event.userChoice
            } finally {
              dismiss()
            }
          }}
        >
          {t.label}
        </button>
        <button
          type="button"
          className="px-2 py-1.5 text-xs text-neutral-600 underline"
          onClick={dismiss}
        >
          {t.dismiss}
        </button>
      </div>
    </aside>
  )
}
