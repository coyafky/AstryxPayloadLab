'use client'
import { useField, useTranslation } from '@payloadcms/ui'
import type { JSONFieldClientComponent } from 'payload'
import type { Journey } from '@/components/journey/model'
import { uiLocale } from '../translations/labels'
import { adminLabel as l } from '@/utilities/adminLabels'

export const title = l('访客旅程', 'Visitor journeys', 'เส้นทางผู้เข้าชม', 'رحلات الزوار')
export const unknown = l('无浏览记录', 'No visit history', 'ไม่มีประวัติ', 'لا يوجد سجل')
export const order = l('提交询盘', 'RFQ submitted', 'ส่งคำขอราคา', 'إرسال الطلب')
export function Timeline({ value }: { value?: Journey | null }) {
  const { i18n } = useTranslation()
  const lang = uiLocale(i18n.language)
  if (!value?.first || !Array.isArray(value.events)) return <p>{unknown[lang]}</p>
  const f = value.first
  const date = (at: number) =>
    new Date(at).toLocaleString(lang, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  return (
    <section className="journey-timeline">
      <strong>
        {l('首次来源', 'First touch', 'แหล่งแรก', 'المصدر الأول')[lang]} ·{' '}
        {f.source || f.referrer || 'Direct / Unknown'} {f.medium && ' / ' + f.medium}
      </strong>
      <p dir="ltr">
        {date(f.at)} · {f.path}
      </p>
      <dl>
        {Object.entries({
          Referrer: f.referrer,
          utm_source: f.source,
          utm_medium: f.medium,
          utm_campaign: f.campaign,
          utm_term: f.term,
          utm_content: f.content,
        }).map(([key, val]) =>
          val ? (
            <section key={key}>
              <dt>{key}</dt>
              <dd dir="auto">{val}</dd>
            </section>
          ) : null,
        )}
      </dl>
      <ol>
        {value.events.map((e, i) => (
          <li key={i}>
            <time>{date(e.at)}</time>
            <section>
              <b>
                {
                  (e.kind === 'basket'
                    ? l('加入询价篮', 'Added to basket', 'เพิ่มในตะกร้า', 'إضافة للسلة')
                    : e.productId
                      ? l('浏览产品', 'Product view', 'ดูสินค้า', 'عرض المنتج')
                      : l('访问页面', 'Page view', 'ดูหน้า', 'عرض الصفحة'))[lang]
                }
              </b>{' '}
              {e.productId && (
                <a href={'/admin/collections/products/' + e.productId}>
                  {[e.model, e.name].filter(Boolean).join(' · ')}
                </a>
              )}
              <small dir="ltr">{e.path}</small>
            </section>
          </li>
        ))}
      </ol>
    </section>
  )
}
const JourneyField: JSONFieldClientComponent = ({ path }) => {
  const { value } = useField<Journey>({ path })
  const { i18n } = useTranslation()
  return (
    <section className="field-type">
      <h3>{title[uiLocale(i18n.language)]}</h3>
      <Timeline value={value} />
    </section>
  )
}
export default JourneyField
