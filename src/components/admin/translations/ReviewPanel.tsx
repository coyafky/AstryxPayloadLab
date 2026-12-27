'use client'
import { useEffect, useRef, useState } from 'react'
import { Button, toast } from '@payloadcms/ui'
import type { TranslationReview } from '@/payload-types'
import { locales, localeLabels, dirOf, type Locale } from '@/utilities/locales'
import type { Source } from './labels'
import type { Entry } from './data'
import { candidates, glossary, localEngine, warnings } from './translate'

export const reviewURL = '/admin/collections/translation-reviews'
const api = '/api/translation-reviews'
export function ReviewPanel({
  source,
  doc,
  lang,
  dirty,
  refresh,
}: {
  source: Source
  doc: Entry
  lang: Locale
  dirty: boolean
  refresh: () => void
}) {
  const t = (zh: string, en: string, th: string, ar: string) => ({ zh, en, th, ar })[lang]
  const [engineName, setEngineName] = useState('Argos')
  const [from, setFrom] = useState<Locale>('en')
  const [to, setTo] = useState<Locale>('th')
  const [reviews, setReviews] = useState<TranslationReview[]>([])
  const [active, setActive] = useState(false)
  const [working, setWorking] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  const [version, retry] = useState(0)
  const [key, choose] = useState('')
  const [manual, setManual] = useState('')
  const [editing, setEditing] = useState<Record<number, string>>({})
  const job = useRef<AbortController | null>(null)
  const waiting = t('待审核', 'Pending', 'รอตรวจ', 'قيد المراجعة')
  const unavailable = t(
    '本地翻译不可用，请用支持 Translator 的 Chrome 下载语言包，或手动提审。',
    'Use Chrome with Translator and its language pack, or submit manually.',
    'ใช้ Chrome พร้อมชุดภาษา หรือส่งด้วยตนเอง',
    'استخدم Chrome وحزمة اللغة أو أرسل يدويًا',
  )
  useEffect(() => {
    const c = new AbortController()
    setReady(false)
    setError('')
    async function load() {
      const query = new URLSearchParams({
        'where[source][equals]': source,
        'where[documentId][equals]': doc.id,
        'where[status][equals]': 'pending',
        limit: '100',
        depth: '0',
      })
      const all: TranslationReview[] = []
      for (let page = 1; ; page++) {
        const res = await fetch(api + '?' + query + '&page=' + page, {
          cache: 'no-store',
          signal: c.signal,
        })
        if (!res.ok) throw Error('HTTP ' + res.status)
        const batch = await res.json()
        all.push(...batch.docs)
        if (!batch.hasNextPage) break
      }
      if (!c.signal.aborted) {
        setReviews(all)
        setReady(true)
        if (all.length) setActive(true)
      }
    }
    load().catch((e) => {
      if (!c.signal.aborted) setError(e.message)
    })
    return () => {
      c.abort()
      job.current?.abort()
    }
  }, [doc.id, source, version])
  const missing = candidates(doc, from, to).filter(
    (r) => !reviews.some((v) => v.to === to && v.fieldKey === r.key),
  )
  const chosen = key ? missing.filter((r) => r.key === key) : missing
  async function write(body: object, id?: number) {
    const res = await fetch(api + (id ? '/' + id : ''), {
      method: id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) throw Error(data.errors?.[0]?.message || res.statusText)
    return data.doc as TranslationReview
  }
  async function generate(isManual: boolean) {
    const c = new AbortController()
    job.current = c
    setWorking(true)
    setError('')
    let translator
    try {
      let translations: string[] = []
      if (!isManual && engineName === 'Argos') {
        setMessage('Argos AI …')
        const res = await fetch('/api/translate-local', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: c.signal,
          body: JSON.stringify({ from, to, texts: chosen.map((r) => r.cells[from]?.text) }),
        })
        if (!res.ok)
          throw Error(
            res.status === 429
              ? t('翻译引擎正忙，请稍后重试', 'Engine busy', 'ระบบกำลังทำงาน', 'المحرك مشغول')
              : t(
                  '本机模型不可用或内容过长，请改单字段、Chrome AI 或手动提审。',
                  'Local model unavailable or input too long. Try a single field, Chrome AI or manual review.',
                  'ลองแปลทีละช่องหรือใช้ Chrome AI',
                  'جرب حقلاً واحداً أو Chrome AI',
                ),
          )
        translations = (await res.json()).texts
      } else if (!isManual) {
        const engine = localEngine()
        if (!engine) throw Error(unavailable)
        setMessage(
          t(
            '正在准备本地语言包',
            'Preparing language pack',
            'กำลังเตรียมชุดภาษา',
            'جار تجهيز حزمة اللغة',
          ),
        )
        translator = await engine
          .create({
            sourceLanguage: from,
            targetLanguage: to,
            signal: c.signal,
            monitor: (m) =>
              m.addEventListener('downloadprogress', (e) =>
                setMessage('Chrome AI · ' + Math.round(e.loaded * 100) + '%'),
              ),
          })
          .catch(() => {
            throw Error(unavailable)
          })
      }
      let i = 0
      for (const row of chosen) {
        setMessage(++i + ' / ' + chosen.length)
        const original = row.cells[from]!.text
        const proposal = translator
          ? await translator.translate(original, { signal: c.signal })
          : isManual
            ? manual
            : translations[i - 1]
        if (c.signal.aborted) break
        const task = await write({
          source,
          documentId: doc.id,
          fieldKey: row.key,
          original,
          from,
          to,
          proposal,
          engine: isManual ? 'Manual' : engineName,
        })
        setReviews((prev) => [task, ...prev])
      }
      if (!c.signal.aborted) {
        choose('')
        setManual('')
        toast.success(waiting + ' · ' + chosen.length)
      }
    } catch (e) {
      if (!c.signal.aborted) setError(e instanceof Error ? e.message : unavailable)
    } finally {
      translator?.destroy()
      setMessage('')
      setWorking(false)
    }
  }
  async function decide(r: TranslationReview, status: 'approved' | 'rejected' | 'pending') {
    setWorking(true)
    setError('')
    try {
      const saved = await write(
        {
          status,
          proposal: (status === 'rejected' ? r.proposal : editing[r.id]) ?? r.proposal,
          expectedVersion: r.updatedAt,
        },
        r.id,
      )
      setEditing((prev) => {
        const next = { ...prev }
        delete next[r.id]
        return next
      })
      if (status === 'pending') {
        setReviews((prev) => prev.map((x) => (x.id === r.id ? saved : x)))
        toast.success(t('候选译文已保存', 'Suggestion saved', 'บันทึกคำแปลแล้ว', 'تم حفظ الاقتراح'))
        return
      }
      setReviews((prev) => prev.filter((x) => x.id !== r.id))
      if (status === 'approved') {
        toast.success(
          source === 'pages'
            ? t('已写入草稿', 'Draft saved', 'บันทึกร่างแล้ว', 'تم حفظ المسودة')
            : t('已写回', 'Applied', 'บันทึกแล้ว', 'تم التطبيق'),
        )
        refresh()
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error')
    } finally {
      setWorking(false)
    }
  }
  const disabled = working || dirty || !ready
  const langOptions = locales.map((l) => (
    <option value={l} key={l}>
      {localeLabels[l]}
    </option>
  ))
  return (
    <section className="ai-review">
      <section className="tr-controls">
        <button
          type="button"
          className="tr-back"
          aria-expanded={active}
          onClick={() => setActive(!active)}
        >
          <b>
            {active ? '−' : '+'}{' '}
            {t(
              'AI 翻译与审核',
              'AI translation & review',
              'แปลและตรวจด้วย AI',
              'الترجمة والمراجعة بالذكاء الاصطناعي',
            )}
          </b>{' '}
          · {waiting} {reviews.length}
        </button>
        <a href={reviewURL} target="_blank" rel="noreferrer">
          {t('全部审核记录', 'Review history', 'ประวัติการตรวจ', 'سجل المراجعة')} ↗
        </a>
        <button
          className="tr-back"
          disabled={working || dirty}
          onClick={() => {
            retry(version + 1)
            refresh()
          }}
        >
          {t('刷新', 'Refresh', 'รีเฟรช', 'تحديث')}
        </button>
      </section>
      {error && (
        <p role="alert" className="tr-error">
          {error}
        </p>
      )}
      {active && (
        <>
          <p>
            {dirty
              ? t(
                  '请先保存或放弃手动修改。',
                  'Resolve unsaved edits first.',
                  'บันทึกการแก้ไขก่อน',
                  'احفظ التغييرات أولاً',
                )
              : t(
                  '只翻译空白文本，跳过 JSON。Argos 在本机运行，非英文互译经英语中转。审核通过前不写回。',
                  'Only blank text fields, excluding JSON. Local Argos pivots via English. Approval required.',
                  'แปลเฉพาะช่องว่าง ไม่รวม JSON Argos แปลผ่านภาษาอังกฤษ ต้องอนุมัติก่อนบันทึก',
                  'للحقول الفارغة فقط دون JSON. يستخدم Argos الإنجليزية وسيطاً. يلزم الاعتماد قبل التطبيق.',
                )}
          </p>
          {engineName === 'Chrome AI' && (
            <small>
              {t(
                '首次使用需下载 Chrome 语言包。',
                'First use downloads the Chrome language pack.',
                'ดาวน์โหลดชุดภาษา Chrome เมื่อใช้ครั้งแรก',
                'يلزم تنزيل حزمة Chrome أول مرة.',
              )}
            </small>
          )}
          <section className="tr-controls">
            <select
              aria-label="Engine"
              value={engineName}
              disabled={working}
              onChange={(e) => setEngineName(e.target.value)}
            >
              <option value="Argos">Argos AI</option>
              <option value="Chrome AI">Chrome AI</option>
            </select>
            <select
              aria-label="From"
              value={from}
              disabled={working}
              onChange={(e) => {
                const v = e.target.value as Locale
                if (v === to) setTo(from)
                setFrom(v)
                choose('')
                setManual('')
              }}
            >
              {langOptions}
            </select>{' '}
            →
            <select
              aria-label="To"
              value={to}
              disabled={working}
              onChange={(e) => {
                const v = e.target.value as Locale
                if (v === from) setFrom(to)
                setTo(v)
                choose('')
                setManual('')
              }}
            >
              {langOptions}
            </select>
            <select
              aria-label="Field"
              disabled={working}
              value={key}
              onChange={(e) => {
                choose(e.target.value)
                setManual('')
              }}
            >
              <option value="">
                {t('全部缺译', 'All missing', 'ทั้งหมดที่ขาด', 'كل الناقص')} · {missing.length}
              </option>
              {missing.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.key}
                </option>
              ))}
            </select>
            <Button
              margin={false}
              disabled={disabled || !chosen.length}
              onClick={() => generate(false)}
            >
              {t('AI 翻译并提审', 'Translate & submit', 'แปลและส่งตรวจ', 'ترجمة وإرسال')} ·{' '}
              {chosen.length}
            </Button>
            {message && (
              <button className="tr-back" onClick={() => job.current?.abort()}>
                {message} ×
              </button>
            )}
          </section>
          {key && chosen.length === 1 && (
            <section className="tr-controls">
              <p dir={dirOf(from)}>{chosen[0].cells[from]?.text}</p>
              <textarea
                aria-label="Manual proposal"
                rows={2}
                disabled={working}
                dir={dirOf(to)}
                value={manual}
                onChange={(e) => setManual(e.target.value)}
              />
              <Button
                margin={false}
                buttonStyle="secondary"
                disabled={disabled || !manual.trim()}
                onClick={() => generate(true)}
              >
                {t('手动提审', 'Submit manually', 'ส่งด้วยตนเอง', 'إرسال يدوي')}
              </Button>
            </section>
          )}
          {reviews.map((r) => {
            const text = editing[r.id] ?? r.proposal
            const flags = warnings(r.original, text)
            const hints = glossary(r.original, r.from, r.to)
            return (
              <article key={r.id}>
                <section>
                  <a href={reviewURL + '/' + r.id} target="_blank" rel="noreferrer">
                    {r.fieldKey} ↗
                  </a>
                  <small>
                    {localeLabels[r.from]} → {localeLabels[r.to]} · {r.engine}
                  </small>
                  <p dir={dirOf(r.from)}>{r.original}</p>
                  {hints.length > 0 && (
                    <small>
                      {t('术语参考', 'Terminology', 'คำศัพท์', 'مصطلحات')} · {hints.join(' / ')}
                    </small>
                  )}
                </section>
                <section>
                  <textarea
                    aria-label={'#' + r.id + ' ' + waiting}
                    rows={3}
                    lang={r.to}
                    dir={dirOf(r.to)}
                    value={text}
                    disabled={working}
                    onChange={(e) => setEditing({ ...editing, [r.id]: e.target.value })}
                  />
                  {text !== r.proposal && (
                    <button
                      className="tr-back"
                      disabled={disabled || !text.trim()}
                      onClick={() => decide(r, 'pending')}
                    >
                      {t('保存候选译文', 'Save suggestion', 'บันทึกคำแปล', 'حفظ الاقتراح')}
                    </button>
                  )}
                  {flags.length > 0 && (
                    <small className="tr-gap">
                      {t('请核对', 'Check', 'ตรวจสอบ', 'تحقق')} · {flags.join(' / ')}
                    </small>
                  )}
                </section>
                <section>
                  <Button
                    margin={false}
                    disabled={disabled || !text.trim()}
                    onClick={() => decide(r, 'approved')}
                  >
                    {source === 'pages'
                      ? t('通过并存草稿', 'Approve draft', 'อนุมัติร่าง', 'اعتماد المسودة')
                      : t('通过并立即生效', 'Approve & apply', 'อนุมัติและใช้', 'اعتماد وتطبيق')}
                  </Button>
                  <button
                    className="tr-back"
                    disabled={disabled}
                    onClick={() => decide(r, 'rejected')}
                  >
                    {t('退回', 'Reject', 'ไม่อนุมัติ', 'رفض')}
                  </button>
                </section>
              </article>
            )
          })}
        </>
      )}
    </section>
  )
}
