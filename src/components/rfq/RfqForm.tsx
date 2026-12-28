'use client'
import { QuoteProgress } from '@/components/mobile/QuoteProgress'
import { labels } from '@/components/mobile/copy'
import { useMobile } from '@/components/mobile/Sheet'

import { Withdraw } from '@/components/journey/Consent'
import { finishVisit, visit } from '@/components/journey/session'
import { skuLine, type WheelSku } from '@/domain/procurement/wheelSku'
import { Button } from '@astryxdesign/core/Button'
import { feedback } from '@/components/feedback/words'
import { validUnits } from '@/components/feedback/model'
import { z } from 'zod'
import React, { useEffect, useState } from 'react'

import type { BasketItem } from '@/domain/procurement/basket'
import { basketCopy } from '@/domain/procurement/basketCopy'
import { normalizeLocale } from '@/utilities/locales'
import type { RfqCopy } from './copy'
import { ContactFields } from './ContactFields'
import { clearDraft, readDraft, writeDraft } from './draftStorage'
import { RequirementsFields } from './RequirementsFields'
import { RfqSuccess } from './RfqSuccess'

type RfqFormProps = {
  locale: string
  copy: RfqCopy
  product: { id: number | string; name: string; moq?: number; sku?: WheelSku } | null
  items?: BasketItem[]
  onSubmitted?: (reference: string) => void
  onBusy?: (busy: boolean) => void
  initialQuantity?: number | null
}

type SubmitState =
  { kind: 'idle' } | { kind: 'error'; message: string } | { kind: 'success'; reference: string }

export function RfqForm(props: RfqFormProps) {
  const id = [
    'meridian.rfq.draft.v2',
    props.locale,
    props.items ? 'basket' : (props.product?.id ?? 'general'),
    props.product?.sku?.code ?? '',
  ].join(':')
  return <DraftForm key={id} {...props} draftKey={id} />
}

function DraftForm({
  draftKey,
  locale,
  copy,
  product,
  items,
  onSubmitted,
  onBusy,
  initialQuantity = null,
}: RfqFormProps & { draftKey: string }) {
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

  const mobile = useMobile(),
    [step, setStep] = useState(0)
  const m = labels[normalizeLocale(locale)]
  const heading = React.useRef<HTMLElement>(null)
  function go(next: number) {
    setStep(next)
    attempt(false)
    setState({ kind: 'idle' })
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true })
      heading.current?.scrollIntoView({ block: 'start' })
    })
  }
  function advance() {
    attempt(true)
    if (step === 0 && (!unitsOK || message.trim().length < 10)) return
    if (step === 1 && (!name.trim() || !validEmail)) return
    go(step + 1)
  }
  const f = feedback[normalizeLocale(locale)]
  const [draft, setDraft] = useState<'saved' | 'restored' | 'unavailable' | null>(null)
  const [dirty, mark] = useState(false)
  const [touched, touch] = useState<Record<string, boolean>>({})
  const [attempted, attempt] = useState(false)
  const minimum = product?.sku ? Math.max(1, product.moq ?? 1) : undefined
  const unitsOK = !!items || validUnits(quantity, minimum)
  const invalidQuantity = f.quantity + (minimum ? ' · MOQ ' + minimum : '')
  const validEmail = z.email().safeParse(email.trim()).success
  function status(field: string, error: string | false) {
    return error && (attempted || touched[field])
      ? { type: 'error' as const, message: error }
      : undefined
  }
  useEffect(() => {
    const stored = readDraft(draftKey)
    if (!stored.ok) {
      setDraft('unavailable')
      return
    }
    if (!stored.data) return
    const d = stored.data
    setName(d.name)
    setEmail(d.email)
    setMessage(d.message)
    setPhone(d.phone)
    setCompany(d.company)
    setCountry(d.country)
    setQuantity(d.quantity)
    setDraft('restored')
  }, [draftKey])
  useEffect(() => {
    if (!dirty || state.kind === 'success') return
    const saved = writeDraft(draftKey, {
      name,
      company,
      email,
      phone,
      country,
      message,
      quantity,
    })
    setDraft(saved ? 'saved' : 'unavailable')
  }, [draftKey, dirty, state.kind, name, company, email, phone, country, message, quantity])
  function forget() {
    mark(false)
    setDraft(null)
    touch({})
    attempt(false)
    if (!clearDraft(draftKey)) setDraft('unavailable')
  }
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (mobile && step < 2) {
      advance()
      return
    }
    attempt(true)

    if (!name.trim() || !email.trim() || !message.trim()) {
      setState({ kind: 'error', message: copy.errorRequired })
      return
    }
    if (!validEmail) {
      setState({ kind: 'error', message: copy.errorEmail })
      return
    }
    if (message.trim().length < 10) {
      setState({ kind: 'error', message: copy.errorMessage })
      return
    }

    if (!unitsOK) {
      setState({ kind: 'error', message: invalidQuantity })
      return
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setState({ kind: 'error', message: copy.errorOffline })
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
      forget()
      finishVisit()
      setState({ kind: 'success', reference: result.reference })
      onSubmitted?.(result.reference)
    } catch {
      setState({
        kind: 'error',
        message:
          typeof navigator !== 'undefined' && !navigator.onLine
            ? copy.errorOffline
            : copy.errorServer,
      })
    } finally {
      setSubmitting(false)
      onBusy?.(false)
    }
  }

  function resetForm() {
    forget()
    setStep(0)
    setName('')
    setCompany('')
    setEmail('')
    setPhone('')
    setCountry('')
    setQuantity(initialQuantity ?? null)
    setMessage(items ? t.request : '')
    setWebsite('')
    setState({ kind: 'idle' })
  }

  if (state.kind === 'success') {
    return <RfqSuccess copy={copy} reference={state.reference} onReset={resetForm} />
  }

  return (
    <form
      noValidate
      onChangeCapture={(e) => {
        const field = e.target.getAttribute('name') || ''
        if (field === 'website') return
        mark(true)
        touch((prev) => ({ ...prev, [field]: true }))
        if (state.kind === 'error') setState({ kind: 'idle' })
      }}
      onBlurCapture={(e) => {
        const field = e.target.getAttribute('name') || ''
        if (field) touch((prev) => ({ ...prev, [field]: true }))
      }}
      onSubmit={handleSubmit}
      className="flex scroll-mt-20 flex-col gap-5"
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

      {draft && (
        <header className="flex flex-wrap items-center justify-between gap-2">
          <small role="status" data-testid="draft-status">
            {f[draft]}
          </small>
          <Button
            type="button"
            size="sm"
            isDisabled={submitting}
            label={f.clear}
            onClick={resetForm}
            data-testid="draft-clear"
          />
        </header>
      )}
      {state.kind === 'error' ? (
        <div
          role="alert"
          data-testid="rfq-error"
          className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.message}
        </div>
      ) : null}

      {mobile && (
        <QuoteProgress
          ref={heading}
          locale={normalizeLocale(locale)}
          step={step}
          items={items}
          product={product}
          quantity={quantity}
        />
      )}
      <ContactFields
        copy={copy}
        values={{ name, company, email, phone, country }}
        validEmail={validEmail}
        status={status}
        onChange={(field, value) => {
          if (field === 'name') setName(value)
          else if (field === 'company') setCompany(value)
          else if (field === 'email') setEmail(value)
          else if (field === 'phone') setPhone(value)
          else setCountry(value)
        }}
        className={mobile && step !== 1 ? 'hidden' : 'grid gap-5 md:grid-cols-2'}
      />
      <RequirementsFields
        copy={copy}
        showQuantity={!items}
        minimum={minimum}
        quantity={quantity}
        onQuantityChange={(value) => {
          mark(true)
          touch((prev) => ({ ...prev, quantity: true }))
          setQuantity(value)
        }}
        quantityStatus={status('quantity', !unitsOK && invalidQuantity)}
        message={message}
        onMessageChange={setMessage}
        messageStatus={status('message', message.trim().length < 10 && copy.errorMessage)}
        className={mobile && step !== 0 ? 'hidden' : 'grid gap-5'}
      />
      {mobile && step === 2 && (
        <section className="grid gap-2 break-words rounded-xl bg-neutral-100 p-4 text-sm">
          <strong>{[name, company].filter(Boolean).join(' · ')}</strong>
          <p>{[email, phone, country].filter(Boolean).join(' · ')}</p>
          {!items && !product && quantity && (
            <p>
              {copy.quantity} · {quantity}
            </p>
          )}
          <p className="whitespace-pre-wrap">{message}</p>
        </section>
      )}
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
        {mobile && step > 0 && (
          <Button
            type="button"
            label={m.back}
            isDisabled={submitting}
            onClick={() => go(step - 1)}
          />
        )}
        {mobile && step < 2 ? (
          <Button
            type="button"
            key="next"
            data-testid="rfq-next"
            label={m.next}
            variant="primary"
            onClick={advance}
          />
        ) : (
          <Button
            type="submit"
            variant="primary"
            label={submitting ? copy.submitting : copy.submit}
            isLoading={submitting}
            data-testid="rfq-submit"
          />
        )}
      </div>
    </form>
  )
}
