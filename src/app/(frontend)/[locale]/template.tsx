'use client'
import { useEffect, useRef, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
export default function Transition({ children }: { children: ReactNode }) {
  const page = useRef<HTMLElement>(null)
  const path = usePathname()
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const animation = page.current?.animate?.([{ opacity: 0.74 }, { opacity: 1 }], {
      duration: 180,
      easing: 'ease-out',
    })
    return () => animation?.cancel()
  }, [path])
  return (
    <section ref={page} className="min-w-0">
      {children}
    </section>
  )
}
