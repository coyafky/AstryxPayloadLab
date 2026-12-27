import type { ArrayField, TextField } from 'payload'

export const localizedText = (name: string, label: string): TextField => ({
  type: 'text',
  name,
  label,
  localized: true,
})

export const rows: ArrayField['admin'] = {
  initCollapsed: true,
  components: { RowLabel: '@/globals/RowLabel#RowLabel' },
}

export function destination(name = 'href', label = '链接', required = true): TextField {
  return {
    type: 'text',
    name,
    label,
    required,
    admin: {
      description: '站内填 /products 或 /about，自动带上语言。外部链接填写完整的 https:// 地址。',
    },
    validate: (value) => {
      if (!value) return required ? '请填写链接' : true
      if (/^\/(?!\/)|^#[^\s]+$/.test(value) && !/[\\\s]/.test(value)) return true
      try {
        if (/^https?:\/\//i.test(value) && new URL(value).hostname) return true
      } catch {}
      return '请填写站内路径、锚点或有效的 HTTP(S) 链接'
    },
  }
}
