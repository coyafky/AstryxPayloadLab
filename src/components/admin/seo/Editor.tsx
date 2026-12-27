'use client'
import { useEffect, useRef, useState, Fragment } from 'react'
import { useTranslation, Button } from '@payloadcms/ui'
import { SearchCheck, Search, ArrowUpRight } from 'lucide-react'
import { locales, localeLabels, dirOf, type Locale } from '@/utilities/locales'
import { sources as names, uiLocale, labels } from '../translations/labels'
import { titles } from './Nav'
import { sitemap, inventory, duplicates, scan, sources, type Row, type Report } from './audit'

export function Editor() {
  const { i18n } = useTranslation()
  const lang = uiLocale(i18n.language)
  const t = (zh: string, en: string, th: string, ar: string) => ({ zh, en, th, ar })[lang]
  const [rows, setRows] = useState<Row[]>([])
  const [reports, setReports] = useState<Record<string, Report | string>>({})
  const [urls, setUrls] = useState<Set<string>>()
  const [mapError, setMapError] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [version, reload] = useState(0)
  const [locale, setLocale] = useState<Locale>('en')
  const [source, setSource] = useState('')
  const [filter, setFilter] = useState('')
  const [query, setQuery] = useState('')
  const [selected, select] = useState('')
  const [progress, setProgress] = useState('')
  const controller = useRef<AbortController | null>(null)
  useEffect(() => {
    const c = new AbortController()
    setLoading(true)
    setError('')
    setReports({})
    setRows([])
    setUrls(undefined)
    setMapError('')
    sitemap(c.signal)
      .then((data) => {
        if (!c.signal.aborted) setUrls(data)
      })
      .catch((e) => {
        if (!c.signal.aborted) setMapError(e.message)
      })
    inventory(c.signal)
      .then((data) => {
        if (!c.signal.aborted) setRows(data)
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(e.message)
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false)
      })
    return () => {
      c.abort()
      controller.current?.abort()
    }
  }, [version])
  async function run(items: Row[]) {
    const queue = items.filter((r) => r.path)
    const c = new AbortController()
    controller.current = c
    let done = 0
    setProgress('0 / ' + queue.length)
    for (const r of queue) {
      let result: Report | string
      try {
        result = await scan(r, c.signal)
      } catch (e) {
        result = e instanceof Error ? e.message : 'Error'
      }
      if (c.signal.aborted) break
      setReports((prev) => ({ ...prev, [r.uid]: result }))
      setProgress(++done + ' / ' + queue.length)
    }
    setProgress('')
  }
  const repeated = duplicates(rows)
  const all = t('全部', 'All', 'ทั้งหมด', 'الكل')
  const missing = t('未填', 'Empty', 'ว่าง', 'فارغ')
  const duplicate = t('重复标题', 'Duplicate title', 'ชื่อซ้ำ', 'عنوان مكرر')
  const blocked = t('路由未生效', 'Inactive route', 'เส้นทางไม่ทำงาน', 'مسار غير نشط')
  const test = t('检查前台', 'Check page', 'ตรวจหน้าเว็บ', 'فحص الصفحة')
  const unchecked = t('未检查', 'Unchecked', 'ยังไม่ตรวจ', 'لم يُفحص')
  const fail = t('前台异常', 'Live issues', 'ปัญหาหน้าเว็บ', 'مشاكل الصفحة')
  const good = t('通过', 'Passed', 'ผ่าน', 'ناجح')
  const edit = t('编辑 SEO', 'Edit SEO', 'แก้ไข SEO', 'تحرير SEO')
  const preview = t('搜索预览', 'Search preview', 'ตัวอย่างผลค้นหา', 'معاينة البحث')
  const article = t('文章', 'Posts', 'บทความ', 'المقالات')
  const sourceName = (s: Row['source']) => (s === 'posts' ? article : names[s][lang])
  const checks: Record<string, [string, (r: Row) => boolean]> = {
    '': [all, () => true],
    title: [missing + ' Title', (r) => !r.title],
    description: [missing + ' Description', (r) => !r.description],
    image: [missing + ' OG', (r) => !r.image],
    duplicate: [duplicate, (r) => repeated.has(r.uid)],
    blocked: [blocked, (r) => !r.path],
    live: [
      fail,
      (r) => {
        const report = reports[r.uid]
        return typeof report === 'string' || !!report?.issues.length
      },
    ],
    sitemap: ['Sitemap −', (r) => !!urls && !!r.path && !urls.has(location.origin + r.path)],
    pending: [unchecked, (r) => !!r.path && !reports[r.uid]],
  }
  const base = rows.filter(
    (r) =>
      (r.locale === locale || r.source === 'posts') &&
      (!source || r.source === source) &&
      [r.name, r.title, r.description, r.path]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  const list = base.filter(checks[filter][1])
  const eligible = list.filter((r) => r.path)
  return (
    <section className="translations seo-center">
      <header>
        <h1>
          <SearchCheck />
          {titles[lang]}
        </h1>
        <p>
          {t(
            '后台按语言显示最新内容，不使用回退值。前台检查读取公开 HTML，包含默认值。文章为各语言共享。',
            'Latest CMS values without fallback. Public HTML includes defaults. Posts are shared.',
            'ข้อมูลล่าสุดไม่ใช้ภาษาสำรอง ตรวจ HTML สาธารณะรวมค่าเริ่มต้น บทความใช้ร่วมกัน',
            'قيم الإدارة دون بدائل. يتضمن الفحص العام القيم الافتراضية. المقالات مشتركة.',
          )}
        </p>
      </header>
      <nav>
        {(['', ...sources] as const).map((s) => (
          <button
            key={s}
            aria-pressed={s === source}
            onClick={() => {
              setSource(s)
              setFilter('')
              select('')
            }}
          >
            {s ? sourceName(s) : all} ·{' '}
            {
              rows.filter(
                (r) => (r.locale === locale || r.source === 'posts') && (!s || s === r.source),
              ).length
            }
          </button>
        ))}
      </nav>
      <section className="tr-controls">
        <label className="tr-search">
          <Search size="1.1em" />
          <input
            type="search"
            aria-label={labels.search[lang]}
            placeholder={t(
              '搜索路径、标题或描述',
              'Search URL, title or description',
              'ค้นหา URL ชื่อหรือคำอธิบาย',
              'بحث في المسار أو العنوان أو الوصف',
            )}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Locale"
          value={locale}
          onChange={(e) => {
            setLocale(e.target.value as Locale)
            select('')
          }}
        >
          {locales.map((l) => (
            <option key={l} value={l}>
              {localeLabels[l]}
            </option>
          ))}
        </select>
        <button
          className="tr-back"
          disabled={!!progress || loading}
          onClick={() => reload(version + 1)}
        >
          {t('刷新数据', 'Refresh', 'รีเฟรช', 'تحديث')}
        </button>
        <strong aria-live="polite">{progress || list.length + ' / ' + base.length}</strong>
        <Button
          disabled={loading || (!progress && !eligible.length)}
          onClick={() => (progress ? controller.current?.abort() : run(eligible))}
        >
          {progress ? t('停止检查', 'Stop', 'หยุด', 'توقف') : test + ' · ' + eligible.length}
        </Button>
      </section>
      <section className="seo-filters">
        {Object.entries(checks).map(([key, [name, match]]) => (
          <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
            {name} <b>{base.filter(match).length}</b>
          </button>
        ))}
      </section>
      {mapError && <p className="tr-gap">{mapError}</p>}
      {error && (
        <p role="alert" className="tr-error">
          {error}
        </p>
      )}
      <section className="tr-scroll">
        <table>
          <thead>
            <tr>
              <th>URL</th>
              <th>Meta title</th>
              <th>Meta description</th>
              <th>OG</th>
              <th>{test}</th>
              <th>{edit}</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => {
              const result = reports[r.uid]
              const report = typeof result === 'object' ? result : undefined
              const active = selected === r.uid
              return (
                <Fragment key={r.uid}>
                  <tr>
                    <th scope="row">
                      <button
                        className="tr-record"
                        aria-expanded={active}
                        onClick={() => select(active ? '' : r.uid)}
                      >
                        <strong dir="ltr">{r.path || r.name}</strong>
                        <small>
                          {sourceName(r.source)} · #{r.id}{' '}
                          {r.draft && t('草稿', 'Draft', 'ฉบับร่าง', 'مسودة')}
                        </small>
                      </button>
                      {!r.path && <small className="tr-gap">{blocked}</small>}
                    </th>
                    {[r.title, r.description].map((value, i) => (
                      <td key={i}>
                        {value ? (
                          <>
                            <p dir="auto" title={value}>
                              {value}
                            </p>
                            <small>
                              {Array.from(value).length}{' '}
                              {i === 0 && repeated.has(r.uid) && (
                                <b className="tr-gap">{duplicate}</b>
                              )}
                            </small>
                          </>
                        ) : (
                          <b className="tr-gap">{missing}</b>
                        )}
                      </td>
                    ))}
                    <td>
                      {r.image ? <b className="tr-good">✓</b> : <b className="tr-gap">{missing}</b>}
                    </td>
                    <td>
                      {!r.path ? (
                        '—'
                      ) : (
                        <>
                          <button
                            className="tr-back"
                            disabled={!!progress}
                            onClick={() => {
                              select(r.uid)
                              void run([r])
                            }}
                          >
                            {typeof result === 'string'
                              ? result
                              : report
                                ? report.issues.join(' · ') || good
                                : unchecked + ' ↗'}
                          </button>
                          {report && (
                            <small>
                              H1 × {report.h1s.length} · Alt ∅ {report.alt}
                            </small>
                          )}
                        </>
                      )}
                    </td>
                    <td>
                      <a
                        href={'/admin/collections/' + r.source + '/' + r.id + '?locale=' + r.locale}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {edit} <ArrowUpRight size="1em" />
                      </a>
                      <button
                        className="tr-back"
                        aria-expanded={active}
                        onClick={() => select(active ? '' : r.uid)}
                      >
                        {preview} {active ? '−' : '+'}
                      </button>
                    </td>
                  </tr>
                  {active && (
                    <tr>
                      <td colSpan={6}>
                        <section className="seo-detail">
                          <article dir={dirOf(r.locale)}>
                            <small>
                              {preview} · {report ? 'HTML' : 'CMS'}
                            </small>
                            {r.path && (
                              <a href={r.path} target="_blank" rel="noreferrer" dir="ltr">
                                {location.origin + r.path}
                              </a>
                            )}
                            <h2>{(report ? report.title : r.title) || missing}</h2>
                            <p>{(report ? report.description : r.description) || missing}</p>
                          </article>
                          <aside>
                            {r.source !== 'posts' && (
                              <a
                                target="_blank"
                                rel="noreferrer"
                                href={'/admin/translations?source=' + r.source + '&id=' + r.id}
                              >
                                {labels.title[lang]} ↗
                              </a>
                            )}
                            {!r.path && (
                              <p>
                                {t(
                                  '请检查 slug 是否为空、被代码路由占用，或 route 未绑定。',
                                  'Check for an empty slug, reserved URL or unbound route.',
                                  'ตรวจสอบ slug และเส้นทางที่จองไว้',
                                  'تحقق من المسار الفارغ أو المحجوز.',
                                )}
                              </p>
                            )}
                            {r.path && (
                              <button
                                className="tr-back"
                                disabled={!!progress}
                                onClick={() => run([r])}
                              >
                                {test} ↻
                              </button>
                            )}
                            {r.path && urls && (
                              <p>
                                <a href="/sitemap.xml" target="_blank" rel="noreferrer">
                                  Sitemap
                                </a>{' '}
                                ·{' '}
                                {urls.has(location.origin + r.path)
                                  ? '✓'
                                  : t('未列入', 'Not listed', 'ไม่อยู่ในรายการ', 'غير مدرج')}
                              </p>
                            )}
                            {report && (
                              <>
                                <p>H1 · {report.h1s.join(' / ') || '—'}</p>
                                <p>Canonical · {report.canonical || '—'}</p>
                                {r.source !== 'posts' && (
                                  <p>
                                    hreflang ·{' '}
                                    {report.languages.length
                                      ? missing + ' ' + report.languages.join(', ')
                                      : '✓'}
                                  </p>
                                )}
                                <p>OG · {report.image || '—'}</p>
                                <p>JSON-LD · {report.schema.join(', ') || '—'}</p>
                                <p>Robots · {report.robots || '—'}</p>
                              </>
                            )}
                          </aside>
                        </section>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
        {!list.length && (
          <p>
            {loading
              ? '…'
              : t('没有匹配的记录', 'No matching records', 'ไม่พบข้อมูล', 'لا توجد نتائج')}
          </p>
        )}
      </section>
    </section>
  )
}
