'use client'

import { TextInput } from '@astryxdesign/core/TextInput'

import type { RfqCopy } from './copy'

export type ContactValues = {
  name: string
  company: string
  email: string
  phone: string
  country: string
}

export type FieldStatus = (
  field: string,
  error: string | false,
) =>
  | {
      type: 'error'
      message: string
    }
  | undefined

export function ContactFields({
  copy,
  values,
  validEmail,
  status,
  onChange,
  className,
}: {
  copy: RfqCopy
  values: ContactValues
  validEmail: boolean
  status: FieldStatus
  onChange: (field: keyof ContactValues, value: string) => void
  className: string
}) {
  return (
    <section className={className}>
      <TextInput
        label={copy.name}
        htmlName="name"
        status={status('name', !values.name.trim() && copy.errorRequired)}
        value={values.name}
        onChange={(value) => onChange('name', value)}
        isRequired
        autoComplete="name"
        width="100%"
      />
      <TextInput
        label={copy.company}
        htmlName="company"
        value={values.company}
        onChange={(value) => onChange('company', value)}
        isOptional
        autoComplete="organization"
        width="100%"
      />
      <TextInput
        label={copy.email}
        type="email"
        htmlName="email"
        status={status(
          'email',
          !values.email.trim() ? copy.errorRequired : !validEmail && copy.errorEmail,
        )}
        value={values.email}
        onChange={(value) => onChange('email', value)}
        isRequired
        autoComplete="email"
        width="100%"
      />
      <TextInput
        label={copy.phone}
        type="tel"
        htmlName="phone"
        value={values.phone}
        onChange={(value) => onChange('phone', value)}
        isOptional
        autoComplete="tel"
        width="100%"
      />
      <TextInput
        label={copy.country}
        htmlName="country"
        value={values.country}
        onChange={(value) => onChange('country', value)}
        isOptional
        autoComplete="country-name"
        width="100%"
      />
    </section>
  )
}
