'use client'
import { type ReactNode } from 'react'
import { BottomSheet } from '@astryxdesign/core/BottomSheet'
import { Drawer } from '@astryxdesign/core/Drawer'
import { useMobile } from './viewport'
export { useMobile }
export function Sheet({
  compact,
  ...props
}: {
  compact?: boolean
  label: string
  isOpen: boolean
  onOpenChange: (v: boolean) => void
  children: ReactNode
  padding?: 5
}) {
  return useMobile() ? (
    <BottomSheet
      height={compact ? 'hug' : '88%'}
      snapPoints={compact ? undefined : [0.52]}
      {...props}
    />
  ) : (
    <Drawer {...props} />
  )
}
