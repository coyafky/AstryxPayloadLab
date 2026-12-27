'use client'
import { createContext, useContext } from 'react'
import type { BuyerTool } from '@/payload-types'
const Settings = createContext<Partial<BuyerTool>>({})
export const BuyerProvider = Settings.Provider
export function useBuyerTools() {
  return useContext(Settings)
}
