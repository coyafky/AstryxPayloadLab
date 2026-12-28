'use client'

import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'

import type { RfqCopy } from './copy'

export function RfqSuccess({
  copy,
  reference,
  onReset,
}: {
  copy: RfqCopy
  reference: string
  onReset: () => void
}) {
  return (
    <Card elevation="low" padding={6} data-testid="rfq-success">
      <div role="status" className="flex flex-col gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide">{copy.eyebrow}</p>
          <h2 className="mt-1 text-2xl font-semibold">{copy.successTitle}</h2>
        </div>
        <p className="opacity-75">{copy.successBody}</p>
        <p className="text-sm">
          {copy.reference}: <strong data-testid="rfq-reference">{reference}</strong>
        </p>
        <div>
          <Button variant="secondary" onClick={onReset} label={copy.successAgain} />
        </div>
      </div>
    </Card>
  )
}
