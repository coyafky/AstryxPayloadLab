import type { WheelSku } from '@/domain/procurement/wheelSku'
export const dimensions = ['diameter', 'pcd', 'finish', 'widthJ', 'offset'] as const
export function optionRow(
  rows: WheelSku[],
  active: WheelSku,
  key: (typeof dimensions)[number],
  value: string | number,
) {
  const before = dimensions.slice(0, dimensions.indexOf(key))
  const possible = rows.filter(
    (r) => r.available && r[key] === value && before.every((k) => r[k] === active[k]),
  )
  const score = (r: WheelSku) => dimensions.filter((k) => r[k] === active[k]).length
  return possible.sort((a, b) => score(b) - score(a))[0]
}
export function presets(min: number) {
  return [...new Set([Math.max(1, min), 4, 20, 40, 100].filter((n) => n >= min))]
}
