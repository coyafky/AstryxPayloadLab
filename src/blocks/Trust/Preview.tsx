'use client'
import { useState } from 'react'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { Button } from '@astryxdesign/core/Button'
import { VStack } from '@astryxdesign/core/Layout'
import { VideoFacade } from '@/components/Media/VideoFacade'

export function Preview({
  url,
  title,
  mime,
  label,
  poster,
}: {
  url: string
  title: string
  mime: string
  label: string
  poster?: string
}) {
  const [open, set] = useState(false)
  const video = mime.startsWith('video/')
  const pdf = mime === 'application/pdf'
  const cover = video ? poster : pdf ? undefined : url
  return (
    <>
      {cover ? (
        <button
          type="button"
          className="group relative block w-full cursor-pointer overflow-hidden rounded-xl bg-neutral-100"
          aria-label={label + ' · ' + title}
          onClick={() => set(true)}
        >
          <img
            className={
              'aspect-video w-full transition-transform group-hover:scale-105 ' +
              (mime.startsWith('image/') ? 'object-contain' : 'object-cover')
            }
            loading="lazy"
            src={cover}
            alt={title}
          />
          <strong className="absolute bottom-3 start-3 rounded-full bg-black/80 px-3 py-1 text-sm text-white">
            {video ? '▶ ' : ''}
            {label}
          </strong>
        </button>
      ) : (
        <Button label={label} variant="secondary" onClick={() => set(true)} />
      )}
      {open && (
        <Dialog isOpen onOpenChange={set} width="min(54rem,94vw)" maxHeight="92dvh" padding={4}>
          <VStack gap={3}>
            <DialogHeader title={title} onOpenChange={set} />
            {video ? (
              <VideoFacade
                src={url}
                poster={poster}
                title={title}
                label={label}
                className="aspect-video max-h-dvh w-full rounded-lg"
                videoClassName="max-h-dvh w-full rounded-lg bg-black"
                testId="trust-video"
              />
            ) : pdf ? (
              <iframe className="h-96 w-full" title={title} src={url} />
            ) : (
              <img className="w-full object-contain" src={url} alt={title} />
            )}
            <a href={url} target="_blank" rel="noopener noreferrer" className="underline">
              {title} ↗
            </a>
          </VStack>
        </Dialog>
      )}
    </>
  )
}
