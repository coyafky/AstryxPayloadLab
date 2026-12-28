import { draftShape } from '@/components/feedback/model'

export type RfqDraft = {
  name: string
  company: string
  email: string
  phone: string
  country: string
  message: string
  quantity: number | null
}

export type DraftReadResult = { ok: true; data: RfqDraft | null } | { ok: false }

export function readDraft(key: string): DraftReadResult {
  try {
    const raw = sessionStorage.getItem(key)
    if (raw === null) return { ok: true, data: null }
    const parsed = draftShape.safeParse(JSON.parse(raw))
    return { ok: true, data: parsed.success ? parsed.data : null }
  } catch {
    return { ok: false }
  }
}

export function writeDraft(key: string, draft: RfqDraft): boolean {
  try {
    sessionStorage.setItem(key, JSON.stringify(draft))
    return true
  } catch {
    return false
  }
}

export function clearDraft(key: string): boolean {
  try {
    sessionStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}
