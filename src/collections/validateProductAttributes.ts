import type { CollectionBeforeValidateHook } from 'payload'
import { ValidationError } from 'payload'

type AttributeOption = {
  value?: string | null
}

type AttributeDefinition = {
  key?: string | null
  type?: string | null
  required?: boolean | null
  options?: AttributeOption[] | null
}

type CategoryLike = {
  attributes?: AttributeDefinition[] | null
}

export const validateProductAttributes: CollectionBeforeValidateHook = async ({
  data,
  originalDoc,
  req,
}) => {
  if (!data) return data

  const categoryRef = data.category ?? originalDoc?.category
  const rawValues = data.attributeValues ?? originalDoc?.attributeValues
  if (!categoryRef) return data

  const categoryId =
    typeof categoryRef === 'object' && categoryRef !== null
      ? (categoryRef as { id?: number | string }).id
      : categoryRef
  if (!categoryId) return data

  const category = (await req.payload
    .findByID({
      collection: 'product-categories',
      id: categoryId as number,
      depth: 0,
      locale: 'en',
    })
    .catch(() => null)) as CategoryLike | null
  if (!category) return data

  const definitions = category.attributes ?? []
  const values =
    rawValues && typeof rawValues === 'object' && !Array.isArray(rawValues)
      ? (rawValues as Record<string, unknown>)
      : {}

  const errors: Array<{ path: string; message: string }> = []
  for (const definition of definitions) {
    if (!definition.key) continue
    const raw = values[definition.key]
    const empty = raw === undefined || raw === null || raw === ''
    if (definition.required && empty) {
      errors.push({
        path: 'attributeValues',
        message: `必填参数未填写 / Required attribute missing: ${definition.key}`,
      })
      continue
    }
    if (empty) continue

    if (definition.type === 'number' && Number.isNaN(Number(raw))) {
      errors.push({
        path: 'attributeValues',
        message: `参数必须为数字 / Attribute must be a number: ${definition.key}`,
      })
    }

    if (definition.type === 'select' && definition.options?.length) {
      const allowed = definition.options.map((option) => String(option.value ?? ''))
      if (!allowed.includes(String(raw))) {
        errors.push({
          path: 'attributeValues',
          message: `参数值不在选项内 / Attribute value is not an allowed option: ${definition.key}`,
        })
      }
    }
  }

  if (errors.length > 0) {
    throw new ValidationError({
      errors,
    })
  }

  return data
}
