'use client'

import { useRowLabel } from '@payloadcms/ui'

export function RowLabel() {
  const { data, rowNumber } = useRowLabel<{ label?: string; title?: string }>()
  return data?.label || data?.title || `第 ${(rowNumber ?? 0) + 1} 项`
}
