'use client'

import { useField, useLocale } from '@payloadcms/ui'
import React, { useEffect, useMemo, useState } from 'react'

type AttributeOption = {
  id?: string
  value?: string | null
  label?: string | null
}

type AttributeDefinition = {
  id?: string
  key?: string | null
  label?: string | null
  type?: string | null
  unit?: string | null
  group?: string | null
  required?: boolean | null
  filterable?: boolean | null
  highlight?: boolean | null
  options?: AttributeOption[] | null
  helpText?: string | null
}

type CategoryDoc = {
  id: number | string
  name?: string | null
  slug?: string | null
  attributes?: AttributeDefinition[] | null
}

type AttributeValues = Record<string, unknown>

type CategoryAttributesFieldProps = {
  path?: string
  field?: {
    label?: unknown
    admin?: {
      description?: unknown
    }
  }
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  borderRadius: 4,
  border: '1px solid var(--theme-elevation-150, #c7c7c7)',
  background: 'var(--theme-elevation-0, #ffffff)',
  color: 'var(--theme-text, #111827)',
  padding: '8px 10px',
  fontSize: 14,
  lineHeight: 1.4,
}

const labelStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'baseline',
  gap: 6,
  fontSize: 13,
  fontWeight: 500,
  color: 'var(--theme-text, #111827)',
}

const mutedStyle: React.CSSProperties = {
  color: 'var(--theme-elevation-400, #6b7280)',
  fontSize: 12,
  fontWeight: 400,
}

function normalizeCategoryId(value: unknown): string | number | null {
  if (value === null || value === undefined || value === '') return null
  if (Array.isArray(value)) return value.length ? normalizeCategoryId(value[0]) : null
  if (typeof value === 'object') {
    const id = (value as { id?: unknown; value?: unknown }).id ?? (value as { value?: unknown }).value
    return typeof id === 'string' || typeof id === 'number' ? id : null
  }
  if (typeof value === 'string' || typeof value === 'number') return value
  return null
}

export function CategoryAttributesField({ path, field }: CategoryAttributesFieldProps) {
  const fieldPath = path || 'attributeValues'
  const { value, setValue } = useField<AttributeValues | null>({ path: fieldPath })
  const { value: categoryValue } = useField<unknown>({ path: 'category' })
  const locale = useLocale() as { code?: string } | undefined
  const localeCode = locale?.code || 'en'

  const categoryId = normalizeCategoryId(categoryValue)
  const [category, setCategory] = useState<CategoryDoc | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!categoryId) {
      setCategory(null)
      setLoading(false)
      setError(null)
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    fetch(
      `/api/product-categories/${encodeURIComponent(String(categoryId))}?depth=0&locale=${encodeURIComponent(localeCode)}`,
      {
        signal: controller.signal,
        credentials: 'include',
      },
    )
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return (await response.json()) as CategoryDoc
      })
      .then((data) => {
        setCategory(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError(err instanceof Error ? err.message : 'Failed to load category template')
        setLoading(false)
      })

    return () => controller.abort()
  }, [categoryId, localeCode])

  const values: AttributeValues = useMemo(() => {
    if (value && typeof value === 'object' && !Array.isArray(value)) return value
    return {}
  }, [value])

  const groupedAttributes = useMemo(() => {
    const groups: Array<{ group: string; attributes: AttributeDefinition[] }> = []
    for (const attribute of category?.attributes ?? []) {
      if (!attribute?.key) continue
      const groupName = attribute.group?.trim() || '其他参数 Other'
      let group = groups.find((entry) => entry.group === groupName)
      if (!group) {
        group = { group: groupName, attributes: [] }
        groups.push(group)
      }
      group.attributes.push(attribute)
    }
    return groups
  }, [category])

  function updateValue(key: string, next: string | boolean) {
    setValue({ ...values, [key]: next })
  }

  return (
    <div
      data-testid="category-attributes-field"
      style={{
        marginBottom: 24,
        padding: '16px 18px',
        borderRadius: 6,
        border: '1px solid var(--theme-elevation-150, #d4d4d4)',
        background: 'var(--theme-elevation-0, #ffffff)',
      }}
    >
      <div style={{ marginBottom: 4, fontSize: 14, fontWeight: 600 }}>
        产品参数 Parameter values
      </div>
      <p style={{ margin: '0 0 14px', fontSize: 12, lineHeight: 1.6, color: 'var(--theme-elevation-400, #6b7280)' }}>
        字段根据上方所选「产品品类」的参数模板自动生成；切换品类或系统语言时这里会同步更新。参数值按 key 保存到当前产品，PDP 按分组和单位自动格式化展示。
      </p>

      {!categoryId ? (
        <div
          data-testid="category-attributes-empty-category"
          style={{
            padding: '12px 14px',
            borderRadius: 4,
            border: '1px dashed var(--theme-elevation-150, #c7c7c7)',
            ...mutedStyle,
          }}
        >
          请先在上方选择「产品品类」，选择后会自动出现该品类的参数输入项。
        </div>
      ) : null}

      {categoryId && loading ? (
        <div data-testid="category-attributes-loading" style={mutedStyle}>
          正在加载品类参数模板…
        </div>
      ) : null}

      {categoryId && error ? (
        <div data-testid="category-attributes-error" style={{ color: 'var(--theme-error-500, #b91c1c)', fontSize: 13 }}>
          参数模板加载失败：{error}
        </div>
      ) : null}

      {categoryId && !loading && !error && groupedAttributes.length === 0 ? (
        <div data-testid="category-attributes-empty" style={mutedStyle}>
          该品类尚未定义参数模板，请在「产品品类」中配置参数。
        </div>
      ) : null}

      {categoryId && !loading && !error && groupedAttributes.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {category?.name ? (
            <div
              data-testid="category-attributes-template-name"
              style={{
                display: 'inline-flex',
                alignSelf: 'flex-start',
                alignItems: 'center',
                gap: 6,
                borderRadius: 999,
                background: 'var(--theme-elevation-50, #f3f4f6)',
                padding: '4px 10px',
                fontSize: 12,
                color: 'var(--theme-elevation-800, #374151)',
              }}
            >
              当前模板：{category.name}
              {category.slug ? <span style={mutedStyle}>· {category.slug}</span> : null}
            </div>
          ) : null}

          {groupedAttributes.map((group, groupIndex) => (
            <div
              key={group.group}
              data-testid={`attr-group-${groupIndex}`}
              style={{
                borderRadius: 6,
                border: '1px solid var(--theme-elevation-100, #e5e7eb)',
                background: 'var(--theme-elevation-50, #fafafa)',
                padding: '12px 14px',
              }}
            >
              <div
                style={{
                  marginBottom: 10,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: 'var(--theme-elevation-400, #6b7280)',
                }}
              >
                {group.group}
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 14,
                }}
              >
                {group.attributes.map((attribute) => {
                  const key = attribute.key as string
                  const current = values[key]
                  const type = attribute.type || 'text'
                  const options = attribute.options ?? []

                  return (
                    <div key={key} data-testid={`attr-item-${key}`} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <label style={labelStyle} htmlFor={`attr-field-${key}`}>
                        {attribute.label || key}
                        {attribute.required ? (
                          <span style={{ color: 'var(--theme-error-500, #b91c1c)' }} aria-hidden="true">
                            *
                          </span>
                        ) : null}
                        {attribute.unit ? <span style={mutedStyle}>单位: {attribute.unit}</span> : null}
                      </label>

                      {type === 'select' ? (
                        <select
                          id={`attr-field-${key}`}
                          data-testid={`attr-field-${key}`}
                          value={current === undefined || current === null ? '' : String(current)}
                          onChange={(event) => updateValue(key, event.target.value)}
                          style={inputStyle}
                        >
                          <option value="">请选择 Select…</option>
                          {options.map((option) => (
                            <option key={String(option.value ?? '')} value={String(option.value ?? '')}>
                              {option.label || option.value}
                            </option>
                          ))}
                        </select>
                      ) : type === 'boolean' ? (
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                          <input
                            id={`attr-field-${key}`}
                            data-testid={`attr-field-${key}`}
                            type="checkbox"
                            checked={current === true}
                            onChange={(event) => updateValue(key, event.target.checked)}
                          />
                          <span>{current === true ? '是 Yes' : '否 No'}</span>
                        </label>
                      ) : (
                        <div style={{ position: 'relative' }}>
                          <input
                            id={`attr-field-${key}`}
                            data-testid={`attr-field-${key}`}
                            type={type === 'number' ? 'number' : 'text'}
                            step={type === 'number' ? 'any' : undefined}
                            value={current === undefined || current === null ? '' : String(current)}
                            onChange={(event) => updateValue(key, event.target.value)}
                            style={{
                              ...inputStyle,
                              paddingInlineEnd: attribute.unit && attribute.unit !== '"' ? 46 : 10,
                            }}
                          />
                          {attribute.unit ? (
                            <span
                              aria-hidden="true"
                              style={{
                                position: 'absolute',
                                insetInlineEnd: 10,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                fontSize: 12,
                                color: 'var(--theme-elevation-400, #6b7280)',
                                pointerEvents: 'none',
                              }}
                            >
                              {attribute.unit}
                            </span>
                          ) : null}
                        </div>
                      )}

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, ...mutedStyle }}>
                        <span style={{ fontFamily: 'monospace' }}>{key}</span>
                        {attribute.highlight ? <span>· 核心参数</span> : null}
                        {attribute.filterable ? <span>· 可筛选</span> : null}
                      </div>
                      {attribute.helpText ? <span style={mutedStyle}>{attribute.helpText}</span> : null}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
