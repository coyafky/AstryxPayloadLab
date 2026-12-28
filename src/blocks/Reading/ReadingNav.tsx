'use client'
import { useEffect, useRef } from 'react'
import { Chapters } from '@/blocks/Interaction/LabControls'
import type { Locale } from '@/utilities/locales'
const labels = { en: 'Reading progress', zh: '阅读进度', th: 'ความคืบหน้าการอ่าน', ar: 'تقدم القراءة' }
export function ReadingNav({
  chapters,
  locale,
}: {
  chapters: { id: string; label: string }[]
  locale: Locale
}) {
  const bar = useRef<HTMLProgressElement>(null)
  useEffect(() => {
    const el = bar.current,
      wrapper = el?.parentElement,
      article = wrapper?.parentElement
    if (!el || !wrapper || !article) return
    let raf = 0
    const update = () => {
      const r = article.getBoundingClientRect()
      const top = Number.parseFloat(getComputedStyle(wrapper).top) || 0
      const travel = Math.max(1, r.height - window.innerHeight + top)
      el.value = Math.min(1, Math.max(0, (top - r.top) / travel))
    }
    const schedule = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(article)
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])
  return (
    <header className="sticky top-16 z-20 bg-white">
      <Chapters chapters={chapters} />
      <progress
        ref={bar}
        aria-label={labels[locale]}
        data-testid="reading-progress"
        max={1}
        value={0}
        className="block h-1 w-full accent-neutral-950"
      />
    </header>
  )
}
