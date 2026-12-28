import type { ImgHTMLAttributes } from 'react'

type ResponsiveImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'alt'> & {
  src: string
  srcSet?: string | null
  sizes?: string
  alt: string
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
}

export function ResponsiveImage({
  src,
  srcSet,
  sizes = '100vw',
  alt,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  ...props
}: ResponsiveImageProps) {
  return (
    <img
      {...props}
      src={src}
      srcSet={srcSet || undefined}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
    />
  )
}
