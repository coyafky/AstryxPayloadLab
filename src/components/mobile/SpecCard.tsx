'use client'
import { QRCodeCanvas } from 'qrcode.react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import type { BasketItem } from '@/domain/procurement/basket'
import { shareURL } from '../feedback/model'
import { labels } from './copy'

export function SpecCard({
  item,
  image,
  spec,
}: {
  item: BasketItem
  image?: string
  spec: string
}) {
  const qr = useRef<HTMLCanvasElement>(null)
  const [file, set] = useState<{ url: string; blob: Blob } | null>(null)
  const [failed, fail] = useState(false)
  const t = labels[item.locale]
  const href = shareURL(location.href, item.sku)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let live = true,
      url = ''
    async function generate() {
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = 1350
      const ctx = canvas.getContext('2d')
      if (!ctx || !qr.current) throw Error()
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, 1080, 1350)
      ctx.fillStyle = 'black'
      const line = (text: string, y: number, size: number, width = 940) => {
        ctx.font = '600 ' + size + 'px system-ui'
        ctx.fillText(text, 68, y, width)
      }
      line(item.model || item.name, 106, 64)
      if (image) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.src = image
        await img.decode()
        const ratio = Math.min(944 / img.width, 640 / img.height)
        ctx.drawImage(
          img,
          (1080 - img.width * ratio) / 2,
          460 - (img.height * ratio) / 2,
          img.width * ratio,
          img.height * ratio,
        )
      }
      line(item.name, 854, 44)
      line(item.sku || item.options.map((o) => o.value).join(' · '), 925, 36)
      line(item.skuSummary || spec.slice(0, 100), 985, 35)
      line('MOQ  ' + item.moq + '   /   QTY  ' + item.quantity, 1100, 40, 640)
      line(t.view, 1200, 34, 640)
      line(location.host, 1260, 30, 640)
      ctx.drawImage(qr.current, 748, 1030, 264, 264)
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw Error()
      if (live) {
        url = URL.createObjectURL(blob)
        set({ blob, url })
      }
    }
    fail(false)
    set(null)
    generate().catch(() => {
      if (live) fail(true)
    })
    return () => {
      live = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [item, image, spec, t, attempt, href])
  const name = (item.sku || item.model || 'product') + '.png'
  async function share() {
    if (!file) return
    const files = [new File([file.blob], name, { type: 'image/png' })]
    try {
      if (navigator.canShare?.({ files })) await navigator.share({ files, title: item.name })
      else await navigator.share({ title: item.name, url: href })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') fail(true)
    }
  }
  return (
    <section className="grid gap-3">
      <QRCodeCanvas className="hidden" value={href} size={264} marginSize={4} ref={qr} />
      {file ? (
        <>
          <img
            src={file.url}
            alt={item.name}
            className="mx-auto w-72 rounded-xl border border-neutral-200"
            data-testid="spec-image"
          />
          <a
            className="rounded-xl bg-neutral-950 p-3 text-center font-semibold text-white"
            download={name}
            href={file.url}
          >
            {t.save}
          </a>
          {typeof navigator.share === 'function' && <Button label={t.share} onClick={share} />}
        </>
      ) : (
        !failed && <progress className="w-full" />
      )}
      {failed && <Button label={t.retry} onClick={() => retry((n) => n + 1)} />}
    </section>
  )
}
