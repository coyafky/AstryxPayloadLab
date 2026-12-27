'use client'

import { Withdraw } from '@/components/journey/Consent'
import { finishVisit, visit } from '@/components/journey/session'
import { skuLine, type WheelSku } from '@/utilities/wheelSku'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { NumberInput } from '@astryxdesign/core/NumberInput'
import { TextArea } from '@astryxdesign/core/TextArea'
import { TextInput } from '@astryxdesign/core/TextInput'
import React, { useState } from 'react'

import type { BasketItem } from '@/components/basket/model'
import { basketCopy } from '@/components/basket/copy'
import { normalizeLocale } from '@/utilities/locales'
import type { RfqCopy } from './copy'

type RfqFormProps = {
  locale: string
  copy: RfqCopy
  product: { id: number | string; name: string; sku?: WheelSku } | null
  items?: BasketItem[]
  onSubmitted?: (reference: string) => void
  onBusy?: (busy: boolean) => void
  initialQuantity?: number | null
}

type SubmitState =
  { kind: 'idle' } | { kind: 'error'; message: string } | { kind: 'success'; reference: string }

export function RfqForm({
  locale,
  copy,
  product,
  items,
  onSubmitted,
  onBusy,
  initialQuantity = null,
}: RfqFormProps) {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState('')
  const [quantity, setQuantity] = useState<number | null>(initialQuantity)
  const t = basketCopy[normalizeLocale(locale)]
  const [message, setMessage] = useState(items ? t.request : '')
  const [printing, setPrinting] = useState(false)
  async function download() {
    setPrinting(true)
    setState({ kind: 'idle' })
    try {
      const response = await fetch('/api/rfq/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, locale, name, company, email, phone, country, message }),
      })
      if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) {
        setState({ kind: 'error', message: response.status === 400 ? t.error : t.failed })
        return
      }
      const url = URL.createObjectURL(await response.blob())
      const link = document.createElement('a')
      link.href = url
      link.download = 'RFQ-' + new Date().toISOString().slice(0, 10) + '.pdf'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch {
      setState({ kind: 'error', message: t.failed })
    } finally {
      setPrinting(false)
    }
  }
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [state, setState] = useState<SubmitState>({ kind: 'idle' })

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    if (!name.trim() || !email.trim() || !message.trim()) {
      setState({ kind: 'error', message: copy.errorRequired })
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState({ kind: 'error', message: copy.errorEmail })
      return
    }
    if (message.trim().length < 10) {
      setState({ kind: 'error', message: copy.errorMessage })
      return
    }

    onBusy?.(true)
    setSubmitting(true)
    setState({ kind: 'idle' })
    try {
      const response = await fetch('/api/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country: country.trim(),
          quantity: quantity ?? undefined,
          message: message.trim(),
          items: product?.sku
            ? [{ productId: Number(product.id), locale, quantity, ...skuLine(product.sku) }]
            : items,
          productId: product?.sku ? undefined : product?.id,
          locale,
          sourcePath: window.location.pathname,
          visit: visit(),
          website,
        }),
      })
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean
        reference?: string
        error?: string
      } | null
      if (!response.ok || !result?.ok || !result.reference) {
        setState({
          kind: 'error',
          message: result?.error === 'invalid_items' ? t.error : copy.errorServer,
        })
        return
      }
      finishVisit()
      setState({ kind: 'success', reference: result.reference })
      onSubmitted?.(result.reference)
    } catch {
      setState({ kind: 'error', message: copy.errorServer })
    } finally {
      setSubmitting(false)
      onBusy?.(false)
    }
  }

  function resetForm() {
    setName('')
    setCompany('')
    setEmail('')
    setPhone('')
    setCountry('')
    setQuantity(initialQuantity ?? null)
    setMessage('')
    setWebsite('')
    setState({ kind: 'idle' })
  }

  if (state.kind === 'success') {
    return (
      <Card elevation="low" padding={6} data-testid="rfq-success">
        <div role="status" className="flex flex-col gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide">{copy.eyebrow}</p>
            <h2 className="mt-1 text-2xl font-semibold">{copy.successTitle}</h2>
          </div>
          <p className="opacity-75">{copy.successBody}</p>
          <p className="text-sm">
            {copy.reference}: <strong data-testid="rfq-reference">{state.reference}</strong>
          </p>
          <div>
            <Button variant="secondary" onClick={resetForm} label={copy.successAgain} />
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card elevation="low" padding={6}>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-5"
        data-testid="rfq-form"
      >
        {items && (
          <Button
            type="button"
            label={t.pdf}
            variant="secondary"
            isLoading={printing}
            isDisabled={submitting}
            onClick={download}
            data-testid="basket-pdf"
          />
        )}
        <p className="text-xs opacity-60">{copy.requiredNote}</p>

        {state.kind === 'error' ? (
          <div
            role="alert"
            data-testid="rfq-error"
            className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {state.message}
          </div>
        ) : null}

        <div className="grid gap-5 md:grid-cols-2">
          <TextInput
            label={copy.name}
            htmlName="name"
            value={name}
            onChange={setName}
            isRequired
            autoComplete="name"
            width="100%"
          />
          <TextInput
            label={copy.company}
            htmlName="company"
            value={company}
            onChange={setCompany}
            isOptional
            autoComplete="organization"
            width="100%"
          />
          <TextInput
            label={copy.email}
            type="email"
            htmlName="email"
            value={email}
            onChange={setEmail}
            isRequired
            autoComplete="email"
            width="100%"
          />
          <TextInput
            label={copy.phone}
            type="tel"
            htmlName="phone"
            value={phone}
            onChange={setPhone}
            isOptional
            autoComplete="tel"
            width="100%"
          />
          <TextInput
            label={copy.country}
            htmlName="country"
            value={country}
            onChange={setCountry}
            isOptional
            autoComplete="country-name"
            width="100%"
          />
          {!items && (
            <NumberInput
              label={copy.quantity}
              htmlName="quantity"
              value={quantity}
              onChange={setQuantity}
              hasClear
              isOptional
              min={0}
              placeholder={copy.quantityPlaceholder}
              width="100%"
            />
          )}
        </div>

        <TextArea
          label={copy.message}
          htmlName="message"
          value={message}
          onChange={setMessage}
          isRequired
          rows={5}
          placeholder={copy.messagePlaceholder}
          width="100%"
        />

        <Withdraw locale={locale} />
        {/* Honeypot field for basic bots; hidden from humans. */}
        <div aria-hidden="true" className="hidden">
          <label htmlFor="rfq-website">Website</label>
          <input
            id="rfq-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            variant="primary"
            label={submitting ? copy.submitting : copy.submit}
            isLoading={submitting}
            data-testid="rfq-submit"
          />
        </div>
      </form>
    </Card>
  )
}
