'use client'

import React from 'react'

import { VideoFacade } from '@/components/Media/VideoFacade'
import { cn } from '@/utilities/ui'

import type { Props as MediaProps } from '../types'

import { getMediaUrl } from '@/utilities/getMediaUrl'

export const VideoMedia: React.FC<MediaProps> = (props) => {
  const { onClick, resource, videoClassName, alt } = props

  if (resource && typeof resource === 'object') {
    const { filename, url } = resource
    const src = url ? getMediaUrl(url) : getMediaUrl(`/media/${filename}`)
    return (
      <VideoFacade
        src={src}
        title={alt}
        className={cn('aspect-video w-full', videoClassName)}
        videoClassName={cn('h-full w-full', videoClassName)}
        loop
        muted
        controls={false}
        testId="media-video"
      />
    )
  }

  return null
}
