'use client'

import { ReviewPanel, reviewURL } from './ReviewPanel'
import { Button, toast, useTranslation } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Languages, Search } from 'lucide-react'
import { dirOf, localeLabels, locales, type Locale } from '@/utilities/locales'
import { labels, sources, uiLocale, type Source } from './labels'
import {
  coverage,
  entry,
  filled,
  load,
  nativeLink,
  saveLocale,
  structured,
  type Changes,
  type Entry,
  type Row,
} from './data'

const zh: Record<string, string> = {
  title: '标题',
  name: '名称',
  description: '说明',
  keywords: '关键词',
  applications: '应用场景',
  leadTime: '交期',
  variants: '规格变体',
  specs: '规格参数',
  customizations: '定制选项',
  label: '标签',
  group: '分组',
  helpText: '提示文字',
  brand: '品牌名称',
  tagline: '品牌副标题',
  company: '版权主体',
  address: '地址',
  hours: '营业时间',
  requestQuote: '询价按钮',
  navLabel: '导航名称',
  languageLabel: '语言切换',
  groupsLabel: '导航名称',
  subject: '主题',
  message: '预填消息',
  caption: '扫码说明',
  heading: '主标题',
  body: '正文',
  primary: '主按钮',
  secondary: '次按钮',
  note: '说明',
  replyNote: '回复时间',
  eyebrow: '引导语',
  'meta.title': 'SEO 标题',
  'meta.description': 'SEO 描述',
}
const hasGap = (r: Row, target: string) =>
  locales.some((l) => filled(r.cells[l]?.text)) &&
  locales.some((l) => (!target || l === target) && !filled(r.cells[l]?.text))
export function Editor() {
  const { i18n } = useTranslation()
  const lang = uiLocale(i18n.language)
  const t = (key: keyof typeof labels) => labels[key][lang]
  const params = useSearchParams()
  const initial = params.get('source')
  const [source, setSource] = useState<Source>(
    initial && Object.hasOwn(sources, initial) ? (initial as Source) : 'pages',
  )
  const [target, setTarget] = useState('')
  const [records, setRecords] = useState<Entry[]>([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [retry, reload] = useState(0)
  const [query, setQuery] = useState('')
  const [only, setOnly] = useState(false)
  const [id, select] = useState(params.get('id') ?? '')
  function address(s: Source, record = '') {
    const url = new URL(window.location.href)
    url.searchParams.set('source', s)
    if (record) url.searchParams.set('id', record)
    else url.searchParams.delete('id')
    window.history.replaceState(null, '', url)
  }
  const [changes, setChanges] = useState<Changes>({})
  const [saving, setSaving] = useState(false)
  const doc = records.find((r) => r.id === id)
  const dirty = locales.reduce((sum, l) => sum + Object.keys(changes[l] ?? {}).length, 0)
  function filterMissing(enabled: boolean) {
    setOnly(enabled)
    if (!enabled) setTarget('')
  }
  useEffect(() => {
    const controller = new AbortController()
    setBusy(true)
    setError('')
    load(source, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setRecords(items)
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false)
      })
    return () => controller.abort()
  }, [source, retry])
  useEffect(() => {
    if (!dirty) return
    function leave(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    function navigate(e: MouseEvent) {
      const link = e.target instanceof Element ? e.target.closest('a') : null
      if (link && link.target !== '_blank' && !window.confirm(labels.confirm[lang])) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', leave)
    document.addEventListener('click', navigate, true)
    return () => {
      window.removeEventListener('beforeunload', leave)
      document.removeEventListener('click', navigate, true)
    }
  }, [dirty, lang])
  function discard() {
    if (dirty && !window.confirm(t('confirm'))) return false
    setChanges({})
    setError('')
    return true
  }
  function value(r: Row, l: Locale) {
    return changes[l]?.[r.key] ?? r.cells[l]?.text ?? ''
  }
  function change(row: Row, l: Locale, v: string) {
    const group = { ...changes[l] }
    if (v === row.cells[l]?.text) delete group[row.key]
    else group[row.key] = v
    setChanges({ ...changes, [l]: group })
  }
  async function save() {
    if (!doc || !dirty || saving) return
    setSaving(true)
    setError('')
    let current = doc
    let active: Locale = 'en'
    try {
      for (const l of locales)
        for (const [key, v] of Object.entries(changes[l] ?? {})) {
          active = l
          if (structured.has(key) && v.trim()) {
            let valid = false
            try {
              valid = Array.isArray(JSON.parse(v))
            } catch {}
            if (!valid) throw new Error(key + ' · ' + t('json'))
          }
        }
      for (const l of locales) {
        active = l
        const patch = changes[l]
        if (!patch || !Object.keys(patch).length) continue
        const saved = await saveLocale(source, current, l, patch, t('conflict'))
        current = entry(source, { ...current.docs, [l]: saved })
        const updated = current
        setRecords((list) => list.map((r) => (r.id === updated.id ? updated : r)))
        setChanges((prev) => ({ ...prev, [l]: {} }))
      }
      toast.success(t('saved'))
    } catch (e) {
      toast.error(localeLabels[active] + ' · ' + (e instanceof Error ? e.message : t('error')))
      setError(localeLabels[active] + ' · ' + (e instanceof Error ? e.message : t('error')))
    } finally {
      setSaving(false)
    }
  }
  const search = query.trim().toLowerCase()
  const list = records.filter(
    (r) =>
      (!only || r.rows.some((row) => hasGap(row, target))) &&
      (!search ||
        [
          r.name,
          r.id,
          ...r.rows.flatMap((row) => Object.values(row.cells).map((c) => c.text)),
        ].some((v) => v.toLowerCase().includes(search))),
  )
  const rows =
    doc?.rows.filter(
      (r) => !only || hasGap(r, target) || locales.some((l) => changes[l]?.[r.key] !== undefined),
    ) ?? []
  const targetFilter = (
    <select
      aria-label={t('missing')}
      value={target}
      onChange={(e) => {
        setTarget(e.target.value)
        if (e.target.value) {
          setOnly(true)
        }
      }}
    >
      <option value="">{t('any')}</option>
      {locales.map((l) => (
        <option key={l} value={l}>
          {localeLabels[l]}
        </option>
      ))}
    </select>
  )
  return (
    <section className="translations" aria-busy={busy || saving}>
      <header>
        <h1>
          <Languages aria-hidden />
          {t('title')}
        </h1>
        <p>
          {t('help')}{' '}
          <a href={reviewURL} target="_blank" rel="noreferrer">
            {
              { zh: '翻译审核', en: 'Translation reviews', th: 'ตรวจคำแปล', ar: 'مراجعات الترجمة' }[
                lang
              ]
            }{' '}
            ↗
          </a>
        </p>
      </header>
      <nav aria-label={t('title')}>
        {(Object.keys(sources) as Source[]).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === source}
            disabled={saving}
            onClick={() => {
              if (source !== s && discard()) {
                select('')
                setBusy(true)
                setRecords([])
                setSource(s)
                address(s)
                setTarget('')
                setOnly(false)
                setQuery('')
              }
            }}
          >
            {sources[s][lang]}
          </button>
        ))}
      </nav>
      {!doc ? (
        <section className="tr-controls">
          <label className="tr-search">
            <Search size="1.1em" />
            <input
              type="search"
              aria-label={t('search')}
              placeholder={t('search')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={only}
              onChange={(e) => filterMissing(e.target.checked)}
            />
            {t('gaps')}
          </label>
          {targetFilter}
          <strong>
            {list.length} / {records.length}
          </strong>
        </section>
      ) : (
        <>
          <section className="tr-controls">
            <button
              type="button"
              className="tr-back"
              disabled={saving}
              onClick={() => {
                if (discard()) {
                  select('')
                  address(source)
                }
              }}
            >
              <ArrowLeft size="1em" />
              {t('back')}
            </button>
            <h2>{doc.name}</h2>
            <label>
              <input
                type="checkbox"
                checked={only}
                onChange={(e) => filterMissing(e.target.checked)}
              />
              {t('gaps')}
            </label>
            {targetFilter}
          </section>
          <p>{source === 'pages' ? t('draftHelp') : t('live')}</p>
          <ReviewPanel
            key={source + doc.id}
            source={source}
            doc={doc}
            lang={lang}
            dirty={!!dirty || saving || busy}
            refresh={() => reload((v) => v + 1)}
          />
        </>
      )}
      {error && (
        <p className="tr-error" role="alert">
          {error} {!doc && <button onClick={() => reload(retry + 1)}>{t('retry')}</button>}
        </p>
      )}
      {busy ? (
        <p role="status">{t('loading')}</p>
      ) : !error || doc ? (
        <section className="tr-scroll">
          <table>
            <thead>
              <tr>
                <th>{doc ? t('field') : sources[source][lang]}</th>
                {locales.map((l) => (
                  <th key={l} lang={l}>
                    <strong>{localeLabels[l]}</strong>
                    {doc && (
                      <a href={nativeLink(source, id, l)} target="_blank" rel="noopener noreferrer">
                        {t('open')} <ArrowUpRight size="1em" />
                      </a>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!doc
                ? list.map((r) => (
                    <tr key={r.id}>
                      <th scope="row">
                        <button
                          className="tr-record"
                          type="button"
                          onClick={() => {
                            select(r.id)
                            address(source, r.id)
                          }}
                        >
                          <strong>{r.name}</strong>
                          <small>
                            #{r.id} · {t('edit')} →
                          </small>
                        </button>
                      </th>
                      {locales.map((l) => {
                        const { count, missing } = coverage(r.rows, l)
                        return (
                          <td key={l}>
                            <p lang={l} dir={dirOf(l)}>
                              {r.rows[0]?.cells[l]?.text || '—'}
                            </p>
                            <small className={missing ? 'tr-gap' : 'tr-good'}>
                              {count + missing === 0
                                ? t('blank')
                                : missing
                                  ? t('missing') + ' ' + missing + ' / ' + (count + missing)
                                  : t('filled') + ' ' + count + ' / ' + count}
                            </small>
                          </td>
                        )
                      })}
                    </tr>
                  ))
                : rows.map((row) => {
                    const key = row.key,
                      short = key.split('.').at(-1) ?? key
                    const height = structured.has(key)
                      ? 9
                      : Math.min(
                          7,
                          Math.max(
                            2,
                            ...locales.map((l) => Math.ceil((row.cells[l]?.text.length ?? 0) / 31)),
                          ),
                        )
                    return (
                      <tr key={key}>
                        <th scope="row">
                          {lang === 'zh' ? zh[key] || zh[short] || short : short}
                          <small>{key}</small>
                        </th>
                        {locales.map((l) => {
                          const v = value(row, l),
                            changed = changes[l]?.[key] !== undefined
                          const gap =
                            !filled(v) && locales.some((other) => filled(value(row, other)))
                          return (
                            <td key={l}>
                              {row.cells[l] ? (
                                <>
                                  <textarea
                                    aria-label={key + ' · ' + localeLabels[l]}
                                    data-field={key}
                                    data-lang={l}
                                    disabled={saving}
                                    lang={l}
                                    dir={structured.has(key) ? 'ltr' : dirOf(l)}
                                    className={changed ? 'tr-edited' : gap ? 'tr-missing' : ''}
                                    value={v}
                                    rows={height}
                                    onChange={(e) => change(row, l, e.target.value)}
                                  />
                                  <small className={gap ? 'tr-gap' : ''}>
                                    {changed ? '● ' : ''}
                                    {gap ? t('missing') : filled(v) ? t('filled') : t('blank')}
                                  </small>
                                </>
                              ) : (
                                <a
                                  className="tr-gap"
                                  target="_blank"
                                  rel="noreferrer"
                                  href={nativeLink(source, id, l)}
                                >
                                  {t('structure')}
                                </a>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
            </tbody>
          </table>
          {(doc ? !rows.length : !list.length) && <p>{t('empty')}</p>}
        </section>
      ) : null}
      {doc && (
        <footer>
          <strong role="status">
            {dirty} {t('dirty')}
          </strong>
          <Button
            margin={false}
            buttonStyle="secondary"
            disabled={!dirty || saving}
            onClick={discard}
          >
            {t('discard')}
          </Button>
          <Button margin={false} disabled={!dirty || saving} onClick={save}>
            {saving ? t('loading') : source === 'pages' ? t('draft') : t('save')}
          </Button>
        </footer>
      )}
    </section>
  )
}
