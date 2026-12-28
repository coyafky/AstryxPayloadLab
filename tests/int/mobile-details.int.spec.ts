import { act, createElement, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import manifest from '@/app/manifest'
import { RetryState } from '@/components/feedback/RetryState'
import { VideoFacade } from '@/components/Media/VideoFacade'
import { NetworkStatus } from '@/components/network/NetworkStatus'
import { clearDraft, readDraft, writeDraft } from '@/components/rfq/draftStorage'
import { buildSrcSet, mediaImageSet, productImageSet } from '@/utilities/responsiveImage'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let mounted: { root: Root; container: HTMLDivElement } | null = null

async function mount(element: ReactElement) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  await act(async () => {
    root.render(element)
  })
  mounted = { root, container }
  return container
}

afterEach(async () => {
  if (mounted) {
    const { root, container } = mounted
    await act(async () => root.unmount())
    container.remove()
    mounted = null
  }
  vi.restoreAllMocks()
  window.localStorage?.clear()
  window.sessionStorage?.clear()
})

function memoryStorage(): Storage & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key) => (data.has(key) ? data.get(key)! : null),
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, String(value)),
  }
}

describe('offline draft storage', () => {
  const key = 'meridian.rfq.draft.v2:test'
  const draft = {
    name: 'Buyer',
    company: 'Co',
    email: 'buyer@example.com',
    phone: '',
    country: '',
    message: 'Need 19 inch wheels',
    quantity: 4,
  }
  let local: ReturnType<typeof memoryStorage>
  const originalLocal = Object.getOwnPropertyDescriptor(window, 'localStorage')

  beforeEach(() => {
    local = memoryStorage()
    Object.defineProperty(window, 'localStorage', { value: local, configurable: true })
  })

  afterEach(() => {
    if (originalLocal) Object.defineProperty(window, 'localStorage', originalLocal)
  })

  it('persists to localStorage and restores after a simulated reload', () => {
    expect(writeDraft(key, draft)).toBe('local')
    expect(window.sessionStorage.getItem(key)).toBeNull()
    const restored = readDraft(key)
    expect(restored).toEqual({ ok: true, data: draft, storage: 'local' })
    expect(clearDraft(key)).toBe(true)
    expect(readDraft(key)).toEqual({ ok: true, data: null, storage: null })
  })

  it('reports corrupt storage and falls back to sessionStorage when localStorage fails', () => {
    local.setItem(key, '{')
    expect(readDraft(key)).toEqual({ ok: false })
    local.removeItem(key)
    local.setItem = () => {
      throw new Error('quota')
    }
    expect(writeDraft(key, draft)).toBe('session')
    expect(window.sessionStorage.getItem(key)).toContain('Buyer')
    expect(readDraft(key)).toMatchObject({ ok: true, data: draft, storage: 'session' })
    window.sessionStorage.removeItem(key)
  })
})

describe('responsive image metadata', () => {
  it('builds sorted srcset candidates and drops invalid or duplicate widths', () => {
    expect(
      buildSrcSet([
        { url: '/a-600.webp', width: 600 },
        { url: '/a-300.webp', width: 300 },
        { url: '/dup.webp', width: 300 },
        { url: null, width: 900 },
        { url: '/zero.webp', width: 0 },
      ]),
    ).toBe('/a-300.webp 300w, /a-600.webp 600w')
    expect(buildSrcSet([])).toBeUndefined()
  })

  it('extracts Payload image sizes while excluding cropped variants', () => {
    const image = mediaImageSet({
      url: '/api/media/file/wheel.jpg',
      alt: 'Wheel',
      width: 1400,
      height: 1050,
      sizes: {
        thumbnail: { url: '/api/media/file/wheel-300x225.jpg', width: 300, height: 225 },
        small: { url: '/api/media/file/wheel-600x450.jpg', width: 600, height: 450 },
        large: { url: '/api/media/file/wheel-1400x1050.jpg', width: 1400, height: 1050 },
        square: { url: '/api/media/file/wheel-500x500.jpg', width: 500, height: 500 },
      },
    })
    expect(image).toMatchObject({
      src: '/api/media/file/wheel.jpg',
      preview: '/api/media/file/wheel-300x225.jpg',
      alt: 'Wheel',
    })
    expect(image?.srcSet).toContain('/api/media/file/wheel-300x225.jpg 300w')
    expect(image?.srcSet).not.toContain('500w')
    const media = {
      url: '/api/media/file/gallery.jpg',
      alt: 'Gallery',
      width: 1200,
      sizes: { small: { url: '/api/media/file/gallery-600.jpg', width: 600 } },
    }
    expect(
      productImageSet({ name: 'Fallback', image: null, gallery: [media] }, 'Fallback')?.srcSet,
    ).toContain('600w')
  })
})

describe('mobile detail components', () => {
  it('shows an offline banner while disconnected and hides it when back online', async () => {
    let online = false
    vi.spyOn(window.navigator, 'onLine', 'get').mockImplementation(() => online)
    const container = await mount(createElement(NetworkStatus, { locale: 'zh' }))
    const banner = container.querySelector('[data-testid="network-status"]')
    expect(banner?.getAttribute('data-online')).toBe('false')
    online = true
    await act(async () => {
      window.dispatchEvent(new Event('online'))
    })
    expect(container.querySelector('[data-testid="network-status"]')?.textContent).toContain(
      '网络已恢复。',
    )
  })

  it('mounts a video only after the facade is clicked', async () => {
    const container = await mount(
      createElement(VideoFacade, {
        src: '/demo.mp4',
        poster: '/poster.jpg',
        title: 'Factory tour',
      }),
    )
    expect(container.querySelector('video')).toBeNull()
    const button = container.querySelector('button')
    await act(async () => {
      button?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.querySelector('video')?.getAttribute('src')).toBe('/demo.mp4')
  })

  it('offers a retry action for failed modules', async () => {
    const retry = vi.fn()
    const container = await mount(createElement(RetryState, { locale: 'en', onRetry: retry }))
    const button = container.querySelector('[data-testid="module-retry"]')
    await act(async () => {
      button?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(retry).toHaveBeenCalledOnce()
  })

  it('ships a manifest with installable icons', () => {
    const icons = manifest().icons ?? []
    expect(manifest().display).toBe('standalone')
    expect(icons.map((icon) => icon.src)).toEqual(
      expect.arrayContaining([
        '/icons/icon-192.png',
        '/icons/icon-512.png',
        '/icons/maskable-512.png',
      ]),
    )
    for (const icon of icons) {
      expect(existsSync(resolve('public', String(icon.src).replace(/^\//, '')))).toBe(true)
    }
  })

  it('keeps reduced-motion, landscape and touch rules in the global stylesheet', () => {
    const css = readFileSync(resolve('src/app/(frontend)/globals.css'), 'utf8')
    expect(css).toContain('prefers-reduced-motion: reduce')
    expect(css).toContain('(orientation: landscape)')
    expect(css).toContain('data-keyboard-open')
    expect(css).toContain('--kb-inset')
  })
})
