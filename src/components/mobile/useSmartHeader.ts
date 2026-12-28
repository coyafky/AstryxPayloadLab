'use client'
import { useEffect } from 'react'
import { phoneQuery } from './viewport'
export function useSmartHeader(pagePath: string) {
  useEffect(() => {
    const media = matchMedia(phoneQuery)
    let host = document.querySelector<HTMLElement>('[data-testid=site-topnav]')
    while (host && getComputedStyle(host).position !== 'sticky') host = host.parentElement
    if (!host) return
    const bar = host
    let last = scrollY
    const show = () => {
      bar.removeAttribute('data-nav-hidden')
      last = scrollY
    }
    const scroll = () => {
      if (
        !media.matches ||
        scrollY < bar.offsetHeight ||
        bar.matches(':focus-within') ||
        document.querySelector('[role="dialog"]')
      )
        return show()
      if (Math.abs(scrollY - last) < 12) return
      bar.toggleAttribute('data-nav-hidden', scrollY > last)
      last = scrollY
    }
    bar.setAttribute('data-smart-nav', '')
    window.addEventListener('scroll', scroll, { passive: true })
    bar.addEventListener('focusin', show)
    media.addEventListener('change', show)
    return () => {
      window.removeEventListener('scroll', scroll)
      bar.removeEventListener('focusin', show)
      media.removeEventListener('change', show)
      bar.removeAttribute('data-smart-nav')
      show()
    }
  }, [pagePath])
}
