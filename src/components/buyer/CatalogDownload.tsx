'use client'
import { useState, type FormEvent } from 'react'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { Button } from '@astryxdesign/core/Button'
import { TextInput } from '@astryxdesign/core/TextInput'
import { VStack } from '@astryxdesign/core/Layout'
import { visit } from '@/components/journey/session'
import { dirOf, type Locale } from '@/utilities/locales'
import { useBuyerTools } from './Settings'
import { copy } from './model'

export function CatalogDownload({ locale }: { locale: Locale }) {
  const tools = useBuyerTools()
  const [open, toggle] = useState(false)
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [busy, loading] = useState(false)
  const [result, set] = useState('')
  const t = copy[locale]
  const label = tools.downloadLabel || t.download
  if (tools.download === false) return null
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const trap = new FormData(event.currentTarget).get('website')
    loading(true)
    set('')
    try {
      const first = visit()?.first
      const response = await fetch('/api/catalog-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          company,
          locale,
          website: trap,
          path: location.pathname,
          source: first?.source || first?.referrer,
          campaign: first?.campaign,
        }),
      })
      if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf'))
        throw Error()
      const url = URL.createObjectURL(await response.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = 'catalog-' + locale + '.pdf'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 60000)
      set(t.success)
      setEmail('')
      setCompany('')
    } catch {
      set(t.error)
    } finally {
      loading(false)
    }
  }
  return (
    <>
      <Button
        label={label + ' · PDF'}
        variant="secondary"
        data-testid="catalog-download"
        onClick={() => {
          set('')
          toggle(true)
        }}
      />
      {open && (
        <Dialog isOpen onOpenChange={toggle} purpose="form" padding={5} width="min(30rem,94vw)">
          <form onSubmit={submit} dir={dirOf(locale)} data-testid="catalog-request">
            <VStack gap={4}>
              <DialogHeader title={label} onOpenChange={toggle} />
              {tools.downloadIntro && <p>{tools.downloadIntro}</p>}
              <p className="text-sm">{t.intro}</p>
              <TextInput
                label={t.email}
                type="email"
                htmlName="email"
                value={email}
                onChange={setEmail}
                isRequired
                width="100%"
                autoComplete="email"
              />
              <TextInput
                label={t.company}
                htmlName="company"
                value={company}
                onChange={setCompany}
                isOptional
                width="100%"
                autoComplete="organization"
              />
              <input
                className="hidden"
                name="website"
                autoComplete="off"
                tabIndex={-1}
                aria-hidden="true"
              />
              <Button
                type="submit"
                label={t.get}
                isLoading={busy}
                isDisabled={busy || !email.trim()}
                data-testid="catalog-submit"
              />
              {result && <p role="status">{result}</p>}
            </VStack>
          </form>
        </Dialog>
      )}
    </>
  )
}
