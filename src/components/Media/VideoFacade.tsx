'use client'

import { useState } from 'react'

type VideoFacadeProps = {
  src: string
  poster?: string | null
  title?: string
  label?: string
  className?: string
  videoClassName?: string
  autoPlay?: boolean
  loop?: boolean
  muted?: boolean
  controls?: boolean
  testId?: string
}

/**
 * Click-to-load video: only mounts the <video> element after an explicit tap,
 * so posters and metadata stay cheap on mobile connections.
 */
export function VideoFacade({
  src,
  poster,
  title,
  label,
  className,
  videoClassName,
  autoPlay = true,
  loop = false,
  muted = false,
  controls = true,
  testId,
}: VideoFacadeProps) {
  const [active, setActive] = useState(false)

  if (active) {
    return (
      <video
        controls={controls}
        autoPlay={autoPlay}
        playsInline
        loop={loop}
        muted={muted}
        preload="metadata"
        poster={poster || undefined}
        src={src}
        className={videoClassName}
        aria-label={title}
        data-testid={testId ? testId + '-video' : 'video-player'}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      className={
        'relative block overflow-hidden bg-neutral-950 text-white ' + (className || 'h-full w-full')
      }
      aria-label={label || title || 'Play video'}
      data-testid={testId || 'video-facade'}
    >
      {poster ? (
        <img
          src={poster}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover opacity-85"
        />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 bg-neutral-900" />
      )}
      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-neutral-950 shadow-lg">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </span>
      {label && (
        <span className="absolute bottom-2 start-2 rounded-full bg-black/75 px-2.5 py-1 text-xs font-medium text-white">
          {label}
        </span>
      )}
    </button>
  )
}
