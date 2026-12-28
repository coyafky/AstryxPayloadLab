'use client'
import { createContext, useContext, useState, type ReactNode } from 'react'
type Panel = 'pick' | 'card' | null
const OptionsContext = createContext<[Panel, (next: Panel) => void] | null>(null)
export function OptionsProvider({ children }: { children: ReactNode }) {
  const state = useState<Panel>(null)
  return <OptionsContext.Provider value={state}>{children}</OptionsContext.Provider>
}
export function useOptions() {
  const state = useContext(OptionsContext)
  if (!state) throw Error('OptionsProvider is required')
  return state
}
