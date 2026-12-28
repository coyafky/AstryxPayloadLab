'use client'

import { NumberInput } from '@astryxdesign/core/NumberInput'
import { TextArea } from '@astryxdesign/core/TextArea'

import type { RfqCopy } from './copy'
import type { FieldStatus } from './ContactFields'

export function RequirementsFields({
  copy,
  showQuantity,
  minimum,
  quantity,
  onQuantityChange,
  quantityStatus,
  message,
  onMessageChange,
  messageStatus,
  className,
}: {
  copy: RfqCopy
  showQuantity: boolean
  minimum?: number
  quantity: number | null
  onQuantityChange: (value: number | null) => void
  quantityStatus: ReturnType<FieldStatus>
  message: string
  onMessageChange: (value: string) => void
  messageStatus: ReturnType<FieldStatus>
  className: string
}) {
  return (
    <section className={className}>
      {showQuantity && (
        <NumberInput
          label={copy.quantity}
          htmlName="quantity"
          status={quantityStatus}
          value={quantity}
          onChange={onQuantityChange}
          hasClear
          isOptional={!minimum}
          isRequired={!!minimum}
          isIntegerOnly
          min={minimum ?? 1}
          placeholder={copy.quantityPlaceholder}
          width="100%"
        />
      )}

      <TextArea
        label={copy.message}
        htmlName="message"
        status={messageStatus}
        value={message}
        onChange={onMessageChange}
        isRequired
        rows={5}
        placeholder={copy.messagePlaceholder}
        width="100%"
      />
    </section>
  )
}
