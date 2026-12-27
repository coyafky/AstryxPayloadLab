'use client'
import { useTranslation } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import { Search, Route } from 'lucide-react'
import { uiLocale } from '../translations/labels'
import { adminLabel as l } from '@/utilities/adminLabels'
import type { Inquiry } from '@/payload-types'
import type { Journey } from '@/components/journey/model'
import { Timeline, title, order, unknown } from './Timeline'

function products(r: Inquiry) {
  const journey = r.journey as Journey | undefined
  return [
    ...new Set(
      journey?.events
        ?.filter((e) => e.kind === 'view' && e.productId)
        .map((e) => e.model || e.name || e.path),
    ),
  ]
}
function lines(r: Inquiry) {
  if (r.items?.length)
    return r.items.map((i) =>
      [i.model || i.name, i.sku, i.specification, '× ' + i.quantity].filter(Boolean).join(' · '),
    )
  const product = typeof r.product === 'object' ? r.product : null
  return [
    [product?.model || product?.name, r.quantity != null ? '× ' + r.quantity : null]
      .filter(Boolean)
      .join(' '),
  ]
}
export function Editor() {
  const { i18n } = useTranslation()
  const lang = uiLocale(i18n.language)
  const [items, setItems] = useState<Inquiry[]>([])
  const [filter, filterBy] = useState('')
  const [q, search] = useState('')
  const [active, open] = useState<number>()
  const [version, reload] = useState(0)
  const [busy, loading] = useState(true)
  const [error, fail] = useState('')
  useEffect(() => {
    const c = new AbortController()
    async function read() {
      const result: Inquiry[] = []
      for (let page = 1; ; page++) {
        const res = await fetch(
          '/api/inquiries?depth=1&limit=50&sort=-createdAt&page=' +
            page +
            '&select[name]=true&select[company]=true&select[country]=true&select[email]=true&select[product]=true&select[quantity]=true&select[items]=true&select[message]=true&select[sourcePath]=true&select[journey]=true&select[campaign]=true&select[trafficSource]=true&select[createdAt]=true&select[status]=true&select[locale]=true',
          { cache: 'no-store', signal: c.signal },
        )
        if (!res.ok) throw Error('HTTP ' + res.status)
        const batch = await res.json()
        result.push(...batch.docs)
        if (!batch.hasNextPage) break
      }
      if (!c.signal.aborted) setItems(result)
    }
    fail('')
    loading(true)
    read()
      .catch((e) => {
        if (!c.signal.aborted) fail(e.message)
      })
      .finally(() => {
        if (!c.signal.aborted) loading(false)
      })
    return () => c.abort()
  }, [version])
  const counts = new Map<string, number>()
  for (const r of items) {
    const key = r.trafficSource || ''
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  const list = items.filter(
    (r) =>
      (!filter || (r.trafficSource || '') === filter.slice(1)) &&
      [
        r.name,
        r.company,
        r.email,
        r.country,
        r.trafficSource,
        r.campaign,
        r.message,
        ...products(r),
        ...lines(r),
        'RFQ-' + String(r.id).padStart(4, '0'),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  const current = list.find((r) => r.id === active) ?? list[0]
  const placeholder = l(
    '搜索客户、活动、产品或询盘号',
    'Search buyers, campaigns, products or RFQ',
    'ค้นหาลูกค้า แคมเปญ สินค้า',
    'بحث عن عميل أو منتج أو طلب',
  )[lang]
  const date = (r: Inquiry) => new Date(r.createdAt).toLocaleString(lang)
  return (
    <section className="translations journeys">
      <header>
        <h1>
          <Route />
          {title[lang]}
        </h1>
        <p>
          {
            l(
              '只统计已提交的询盘。来源和浏览记录由访客授权提供，最多保留最近 50 步。历史或未授权的询盘仍可查看。',
              'Submitted RFQs only. Up to 50 steps with permission. Older requests may have no history.',
              'เฉพาะคำขอที่ส่งแล้ว บันทึกไม่เกิน 50 ขั้นตอนเมื่ออนุญาต',
              'الطلبات المرسلة فقط. حتى 50 خطوة بإذن الزائر.',
            )[lang]
          }
        </p>
      </header>
      <section className="tr-controls">
        <label className="tr-search">
          <Search size="1em" />
          <input
            type="search"
            placeholder={placeholder}
            aria-label={placeholder}
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select aria-label="Source" value={filter} onChange={(e) => filterBy(e.target.value)}>
          <option value="">{l('全部来源', 'All sources', 'ทุกแหล่ง', 'كل المصادر')[lang]}</option>
          {[...counts].map(([name, n]) => (
            <option key={name} value={'#' + name}>
              {name || unknown[lang]} · {n}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="tr-back"
          disabled={busy}
          onClick={() => reload(version + 1)}
        >
          {l('刷新', 'Refresh', 'รีเฟรช', 'تحديث')[lang]}
        </button>
        <strong>{busy ? '…' : list.length + ' / ' + items.length + ' RFQ'}</strong>
      </section>
      {error ? (
        <p role="alert">{error}</p>
      ) : current ? (
        <section className="journey-grid">
          <aside>
            {list.map((r) => (
              <button key={r.id} aria-pressed={r.id === current.id} onClick={() => open(r.id)}>
                <b>
                  RFQ-{String(r.id).padStart(4, '0')} · {r.company || r.name}
                </b>
                <small>
                  {date(r)} · {r.country || r.locale}
                </small>
                <p>{[r.trafficSource || unknown[lang], r.campaign].filter(Boolean).join(' / ')}</p>
                {products(r).length > 0 && <small>{products(r).join(' · ')}</small>}
              </button>
            ))}
          </aside>
          <article>
            <h2>
              {current.name} · {current.company || current.country || current.locale}
            </h2>
            <p>
              {current.email} · {current.status}
            </p>
            <Timeline value={current.journey as Journey | undefined} />
            <section className="journey-rfq">
              <a href={'/admin/collections/inquiries/' + current.id}>
                <b>
                  {order[lang]} · RFQ-{String(current.id).padStart(4, '0')} ↗
                </b>
              </a>
              <small>
                {date(current)} · {current.sourcePath?.split('?')[0]} · {current.locale}
              </small>
              {lines(current).map((line, i) => (
                <p key={i}>
                  <b>{line}</b>
                </p>
              ))}
              <p dir="auto">{current.message}</p>
            </section>
          </article>
        </section>
      ) : (
        <p>
          {busy ? '…' : l('没有匹配的询盘', 'No matching RFQs', 'ไม่พบคำขอ', 'لا توجد طلبات')[lang]}
        </p>
      )}
    </section>
  )
}
