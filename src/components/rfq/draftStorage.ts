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

export type DraftReadResult =
  { ok: true; data: RfqDraft | null; storage: 'local' | 'session' | null } | { ok: false }

function localStore(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function sessionStore(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

export function readDraft(key: string): DraftReadResult {
  const local = localStore()
  const session = sessionStore()
  if (!local && !session) return { ok: false }

  for (const [store, name] of [
    [local, 'local'],
    [session, 'session'],
  ] as const) {
    if (!store) continue
    let raw: string | null
    try {
      raw = store.getItem(key)
    } catch {
      continue
    }
    if (raw === null) continue
    try {
      const parsed = draftShape.safeParse(JSON.parse(raw))
      if (parsed.success) return { ok: true, data: parsed.data, storage: name }
    } catch {
      return { ok: false }
    }
  }
  return { ok: true, data: null, storage: null }
}

/** Prefers localStorage so the draft survives closing the tab; falls back to sessionStorage. */
export function writeDraft(key: string, draft: RfqDraft): 'local' | 'session' | null {
  const payload = JSON.stringify(draft)
  const local = localStore()
  if (local) {
    try {
      local.setItem(key, payload)
      return 'local'
    } catch {}
  }
  const session = sessionStore()
  if (session) {
    try {
      session.setItem(key, payload)
      return 'session'
    } catch {}
  }
  return null
}

export function clearDraft(key: string): boolean {
  const local = localStore()
  const session = sessionStore()
  if (!local && !session) return false
  let ok = true
  for (const store of [local, session]) {
    if (!store) continue
    try {
      store.removeItem(key)
    } catch {
      ok = false
    }
  }
  return ok
}
