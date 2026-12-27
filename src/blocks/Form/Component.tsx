'use client'
import type { Form as FormType } from '@/payload-types'
import type { Locale } from '@/utilities/locales'
import { PageText } from '@/components/pages/PageContent'
import { VStack } from '@astryxdesign/core/Layout'
import { TextInput } from '@astryxdesign/core/TextInput'
import { TextArea } from '@astryxdesign/core/TextArea'
import { Button } from '@astryxdesign/core/Button'

import { useRouter } from 'next/navigation'
import React, { useCallback, useState } from 'react'
import { useForm, FormProvider, Controller } from 'react-hook-form'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

import { fields } from './fields'
import { getClientSideURL } from '@/utilities/getURL'

export type FormBlockType = {
  blockName?: string
  blockType?: 'formBlock'
  locale: Locale
  enableIntro: boolean
  form: FormType
  introContent?: DefaultTypedEditorState
}

export const FormBlock: React.FC<
  {
    id?: string
  } & FormBlockType
> = (props) => {
  const {
    locale,
    enableIntro,
    form: formFromProps,
    form: { id: formID, confirmationMessage, confirmationType, redirect, submitButtonLabel },
    introContent,
  } = props

  const formMethods = useForm<Record<string, string>>()
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
  } = formMethods

  const [isLoading, setIsLoading] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState<boolean>()
  const [error, setError] = useState<{ message: string; status?: string } | undefined>()
  const router = useRouter()

  const onSubmit = useCallback(
    async (data: Record<string, string>) => {
      setError(undefined)

      const dataToSend = Object.entries(data).map(([name, value]) => ({
        field: name,
        value,
      }))

      setIsLoading(true)

      try {
        const req = await fetch(`${getClientSideURL()}/api/form-submissions`, {
          body: JSON.stringify({
            form: formID,
            submissionData: dataToSend,
          }),
          headers: {
            'Content-Type': 'application/json',
          },
          method: 'POST',
        })

        const res = await req.json()

        if (req.status >= 400) {
          setIsLoading(false)

          setError({
            message: res.errors?.[0]?.message || 'Internal Server Error',
            status: res.status,
          })

          return
        }

        setIsLoading(false)
        setHasSubmitted(true)

        if (confirmationType === 'redirect' && redirect) {
          const { url } = redirect

          const redirectUrl = url

          if (redirectUrl) router.push(redirectUrl)
        }
      } catch (err) {
        console.warn(err)
        setIsLoading(false)
        setError({
          message: 'Something went wrong.',
        })
      }
    },
    [router, formID, redirect, confirmationType],
  )

  const requiredMessage = {
    zh: '请填写此项',
    en: 'This field is required',
    ar: 'هذا الحقل مطلوب',
    th: 'กรุณากรอกข้อมูล',
  }[locale]
  return (
    <VStack gap={6} className="mx-auto w-full max-w-xl">
      {enableIntro && !hasSubmitted && <PageText data={introContent} locale={locale} />}
      <FormProvider {...formMethods}>
        {hasSubmitted && confirmationType === 'message' && (
          <PageText data={confirmationMessage} locale={locale} />
        )}
        {error && <p role="alert">{error.message}</p>}
        {!hasSubmitted && (
          <form onSubmit={handleSubmit(onSubmit)}>
            <VStack gap={4}>
              {formFromProps.fields?.map((item, index) => {
                const key = item.id ?? index
                if (
                  item.blockType === 'text' ||
                  item.blockType === 'email' ||
                  item.blockType === 'number' ||
                  item.blockType === 'textarea'
                ) {
                  const phone = item.blockType === 'number' && /phone|tel/i.test(item.name)
                  return (
                    <Controller
                      key={key}
                      name={item.name}
                      control={control}
                      defaultValue={String('defaultValue' in item ? (item.defaultValue ?? '') : '')}
                      rules={{
                        required: item.required ? requiredMessage : false,
                        pattern:
                          item.blockType === 'number' && !phone
                            ? {
                                value: /^-?\d+(\.\d+)?$/,
                                message: locale === 'zh' ? '请输入数字' : 'Enter a number',
                              }
                            : undefined,
                      }}
                      render={({ field, fieldState }) => {
                        const props = {
                          label: item.label || item.name,
                          value: field.value,
                          onChange: field.onChange,
                          isRequired: !!item.required,
                          status: fieldState.error
                            ? { type: 'error' as const, message: fieldState.error.message }
                            : undefined,
                        }
                        return item.blockType === 'textarea' ? (
                          <TextArea {...props} rows={5} />
                        ) : (
                          <TextInput
                            {...props}
                            type={item.blockType === 'email' ? 'email' : phone ? 'tel' : 'text'}
                          />
                        )
                      }}
                    />
                  )
                }
                // Preserve the plugin's other native field adapters.
                const Field = fields[item.blockType] as React.ElementType
                return Field ? (
                  <Field
                    key={key}
                    form={formFromProps}
                    {...item}
                    {...formMethods}
                    control={control}
                    errors={errors}
                    register={register}
                  />
                ) : null
              })}
              <Button
                type="submit"
                variant="primary"
                label={submitButtonLabel || 'Submit'}
                isLoading={isLoading}
              />
            </VStack>
          </form>
        )}
      </FormProvider>
    </VStack>
  )
}
