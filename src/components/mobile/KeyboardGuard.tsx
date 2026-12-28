'use client'

import { useEffect } from 'react'

/**
 * Tracks the visual viewport so fixed bottom UI and focused form fields stay
 * above the on-screen keyboard on mobile browsers.
 */
export function KeyboardGuard() {
  useEffect(() => {
    const root = document.documentElement
    const viewport = window.visualViewport
    if (!viewport) return
    let frame = 0

    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const inset =
          viewport.scale > 1.05
            ? 0
            : Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop))
        root.style.setProperty('--kb-inset', `${inset}px`)
        root.toggleAttribute('data-keyboard-open', inset > 80)
      })
    }

    const reveal = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null
      if (!target || !target.matches('input, textarea, select, [contenteditable="true"]')) return
      window.setTimeout(() => {
        const rect = target.getBoundingClientRect()
        const visibleBottom = (window.visualViewport?.height ?? window.innerHeight) - 24
        if (rect.top < 12 || rect.bottom > visibleBottom) {
          target.scrollIntoView({ block: 'center', inline: 'nearest' })
        }
      }, 180)
    }

    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    document.addEventListener('focusin', reveal)
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      document.removeEventListener('focusin', reveal)
      root.style.removeProperty('--kb-inset')
      root.removeAttribute('data-keyboard-open')
    }
  }, [])

  return null
}
