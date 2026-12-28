'use client'

import { createContext, useContext, useEffect } from 'react'
import type { ProductContext } from './tools'

export const SetProduct = createContext<(value: ProductContext | null) => void>(() => {})
export function useContactProduct({ id, name, model, moq,sku, quantity }: ProductContext) {
  const update = useContext(SetProduct)
  useEffect(() => {
    update({ id, name, model, moq,sku, quantity })
    return () => update(null)
  }, [id, name, model, moq,sku, quantity, update])
}
