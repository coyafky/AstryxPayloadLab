import { Fragment } from 'react'
import type { Page } from '@/payload-types'
import type { Locale } from '@/utilities/locales'
import { Heading } from '@astryxdesign/core/Text'
import { Preview } from './Preview'

type Trust = Extract<Page['layout'][number], { heading: string; items: unknown[] }>
const labels = {
  en: [
    'Preview',
    'Verify',
    'Expires',
    'Expired',
    'Report',
    'Download',
    'Play',
    'Requirement',
    'Solution',
    'Outcome',
    'Applicable products',
  ],
  zh: [
    '预览',
    '前往核验',
    '有效期至',
    '已过期',
    '查看报告',
    '下载',
    '播放',
    '采购需求',
    '解决方案',
    '结果',
    '适用产品',
  ],
  th: [
    'ดูตัวอย่าง',
    'ตรวจสอบ',
    'วันหมดอายุ',
    'หมดอายุแล้ว',
    'ดูรายงาน',
    'ดาวน์โหลด',
    'เล่น',
    'ความต้องการ',
    'แนวทาง',
    'ผลลัพธ์',
    'สินค้าที่เกี่ยวข้อง',
  ],
  ar: [
    'معاينة',
    'تحقق',
    'صالح حتى',
    'منتهي الصلاحية',
    'عرض التقرير',
    'تنزيل',
    'تشغيل',
    'الطلب',
    'الحل',
    'النتيجة',
    'المنتجات المعنية',
  ],
}
export function TrustBlock({ block, locale }: { block: Trust; locale: Locale }) {
  const { heading, intro, blockType: kind } = block
  const [
    preview,
    verify,
    expires,
    expired,
    report,
    download,
    play,
    need,
    solution,
    result,
    applicable,
  ] = labels[locale]
  const grid =
    kind === 'factoryGallery' || kind === 'tradeAssurance'
      ? 'sm:grid-cols-2 lg:grid-cols-3'
      : kind === 'shipmentShowcase' || kind === 'certificationGallery'
        ? 'sm:grid-cols-2'
        : ''
  const timeline = kind === 'manufacturingProcess'
  const today = new Date().toISOString().slice(0, 10)
  return (
    <section
      data-trust={kind}
      className="grid min-w-0 gap-5 border-t border-neutral-200 pt-8 text-start"
    >
      <header className="grid gap-2">
        <Heading level={2}>{heading}</Heading>
        {intro && <p className="max-w-prose whitespace-pre-line text-neutral-600">{intro}</p>}
      </header>
      <ol className={'grid list-none gap-4 p-0 ' + grid}>
        {block.items?.map((item, i) => {
          const file = 'file' in item && typeof item.file === 'object' ? item.file : null
          const poster =
            'poster' in item && typeof item.poster === 'object' ? item.poster?.url : undefined
          const url = file?.url
          const key = item.id || i
          if ('answer' in item)
            return (
              <li key={key} className="border-b border-neutral-200 pb-4">
                <details>
                  <summary className="cursor-pointer font-semibold">{item.title}</summary>
                  <p className="mt-3 max-w-prose whitespace-pre-line text-neutral-700">
                    {item.answer}
                  </p>
                </details>
              </li>
            )
          const dated = 'expiry' in item ? item.expiry?.slice(0, 10) : undefined
          const library = 'category' in item
          const row = library || kind === 'qualityControl'
          return (
            <li
              key={key}
              className={
                timeline
                  ? 'flex gap-4 border-s-2 border-neutral-300 ps-5'
                  : row
                    ? 'flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4'
                    : 'grid min-w-0 content-start gap-3 rounded-2xl bg-neutral-50 p-5'
              }
            >
              {timeline && (
                <strong className="text-2xl font-semibold tabular-nums text-neutral-500">
                  {String(i + 1).padStart(2, '0')}
                </strong>
              )}
              {url && !row && (
                <Preview
                  url={url}
                  mime={file.mimeType || ''}
                  poster={poster || undefined}
                  title={item.title}
                  label={kind === 'videoModal' ? play : preview}
                />
              )}
              <section className="grid min-w-0 gap-2 break-words">
                {'market' in item && (
                  <small>
                    {item.market} {'shipped' in item && item.shipped?.slice(0, 10)}
                  </small>
                )}
                {library && (
                  <small>
                    {item.category} · {file?.filename}
                  </small>
                )}
                <h3 className="text-lg font-semibold">{item.title}</h3>
                {'issuer' in item && (
                  <>
                    <p>
                      {item.issuer} {item.reference && <bdi>{item.reference}</bdi>}
                    </p>
                    {dated && (
                      <p className={dated < today ? 'font-semibold text-red-700' : ''}>
                        {dated < today ? expired : expires} · <time dateTime={dated}>{dated}</time>
                      </p>
                    )}
                    {item.verify?.startsWith('https://') && (
                      <a
                        className="underline"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={item.verify}
                      >
                        {verify} ↗
                      </a>
                    )}
                  </>
                )}
                {'standard' in item && <p>{item.standard}</p>}
                {'detail' in item && item.detail && (
                  <p className="max-w-prose whitespace-pre-line text-neutral-700">{item.detail}</p>
                )}
                {'solution' in item && (
                  <dl className="grid gap-2 sm:grid-cols-2">
                    {[
                      [need, item.need],
                      [solution, item.solution],
                      [result, item.result],
                    ].map(
                      ([label, value]) =>
                        value && (
                          <Fragment key={label}>
                            <dt className="text-sm text-neutral-600">{label}</dt>
                            <dd className="mt-1 whitespace-pre-line">{value}</dd>
                          </Fragment>
                        ),
                    )}
                  </dl>
                )}
                {'products' in item && !!item.products?.length && (
                  <nav className="flex flex-wrap gap-3 text-sm">
                    {applicable}
                    {item.products.map((p) =>
                      typeof p === 'object' && p.slug ? (
                        <a
                          key={p.id}
                          className="underline underline-offset-4"
                          href={'/' + locale + '/products/' + encodeURIComponent(p.slug)}
                        >
                          {p.model || p.name}
                        </a>
                      ) : null,
                    )}
                  </nav>
                )}
              </section>
              {url && row && (
                <section className="flex flex-wrap items-center gap-4">
                  <Preview
                    url={url}
                    mime={file.mimeType || ''}
                    title={item.title}
                    label={library ? preview : report}
                  />
                  <a className="font-medium underline" href={url} download={file.filename || true}>
                    {download} ↓
                  </a>
                </section>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
