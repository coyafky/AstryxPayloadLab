import type { WheelStudioBlock } from '@/payload-types'

export function validGridSize(value: unknown) {
  return (
    (typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 24) ||
    '请输入 1 到 24 之间的整数'
  )
}

export const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n))

// An orbit loops. An assembly sequence has two physical end stops.
export function seekFrame(n: number, count: number, assembly: boolean) {
  return assembly ? clamp(n, count - 1) : ((n % count) + count) % count
}

export function frameCrop(
  sheet: Pick<WheelStudioBlock['spin'], 'columns' | 'rows'>,
  frame: number,
  x: number,
  y: number,
  zoom: number,
) {
  const i = clamp(Math.round(frame), sheet.columns * sheet.rows - 1)
  const size = 1 / Math.max(1, Math.min(zoom, 4))
  const dx = clamp(x / 100 - size / 2, 1 - size),
    dy = clamp(y / 100 - size / 2, 1 - size)
  return { left: (i % sheet.columns) + dx, top: Math.floor(i / sheet.columns) + dy, size }
}
