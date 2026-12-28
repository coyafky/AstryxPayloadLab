'use client'
import { Selector } from '@astryxdesign/core/Selector'
import type { Locale } from '@/utilities/locales'
import { skuSummary, type WheelSku } from '@/domain/procurement/wheelSku'

export function SkuPicker({
  rows,
  current,
  locale,
  onChange,
}: {
  rows: WheelSku[]
  current: WheelSku
  locale: Locale
  onChange: (code: string) => void
}) {
  return (
    <section className="grid min-w-0 gap-2 py-2" data-testid="sku-picker">
      <Selector
        label={'SKU · ' + rows.length}
        width="100%"
        size="sm"
        value={current.code}
        options={rows.map((row) => ({
          label: row.code,
          value: row.code,
          description: skuSummary(row, locale),
        }))}
        onChange={(value) => {
          if (value) onChange(value)
        }}
      />

      <p dir="auto" className="text-sm font-medium" data-testid="sku-summary">
        {skuSummary(current, locale)}
      </p>
    </section>
  )
}
