'use client'

import { RowLabelProps, useRowLabel } from '@payloadcms/ui'

type AttributeRow = {
  key?: string
  label?: unknown
}

export const ProductAttributeRowLabel: React.FC<RowLabelProps> = () => {
  const data = useRowLabel<AttributeRow>()
  const localizedLabel =
    data?.data?.label && typeof data.data.label === 'object'
      ? Object.values(data.data.label as Record<string, unknown>).find((value) => typeof value === 'string')
      : data?.data?.label
  const label =
    typeof localizedLabel === 'string' && localizedLabel.trim()
      ? localizedLabel
      : data?.data?.key || `Attribute ${(data?.rowNumber ?? 0) + 1}`
  return <div>{label}</div>
}
