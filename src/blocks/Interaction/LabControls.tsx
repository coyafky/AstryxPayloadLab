'use client'
import { useState, useEffect, useRef } from 'react'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { SkuPicker } from '@/components/catalog/SkuPicker'
import { AddToBasket } from '@/components/basket/Basket'
import { basketCopy } from '@/domain/procurement/basketCopy'
import { skuSummary, skuLine, type WheelSku } from '@/domain/procurement/wheelSku'
import type { Locale } from '@/utilities/locales'

export function Chapters({ chapters }: { chapters: { id: string; label: string }[] }) {
  const [active, set] = useState(chapters[0]?.id)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    const update = () => {
      const threshold = (nav.current?.getBoundingClientRect().bottom ?? 120) + 70
      let current = chapters[0]?.id
      for (const c of chapters)
        if ((document.getElementById(c.id)?.getBoundingClientRect().top ?? Infinity) <= threshold)
          current = c.id
      set(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [chapters])
  useEffect(() => {
    const link = nav.current?.querySelector('a[aria-current]')
    if (link && nav.current) {
      const box = link.getBoundingClientRect(),
        area = nav.current.getBoundingClientRect()
      if (box.left < area.left || box.right > area.right)
        nav.current.scrollLeft += box.left - area.left - (area.width - box.width) / 2
    }
  }, [active])
  return (
    <nav
      ref={nav}
      data-testid="chapter-nav"
      className="sticky top-16 z-20 flex w-full gap-5 overflow-x-auto border-b border-neutral-200 bg-white"
    >
      {chapters.map(({ id, label }, i) => (
        <a
          key={id}
          href={'#' + id}
          aria-current={active === id ? 'location' : undefined}
          className={
            active === id
              ? 'shrink-0 border-b-2 border-neutral-950 py-4 text-sm font-medium text-neutral-950'
              : 'shrink-0 border-b-2 border-transparent py-4 text-sm font-medium text-neutral-500'
          }
        >
          {String(i + 1).padStart(2, '0')}　{label}
        </a>
      ))}
    </nav>
  )
}

const words = {
  zh: [
    '网格',
    '列表',
    '规格表',
    '撤销',
    '已加入',
    '已撤销本次添加',
    '切换视图，选择规格并按起订量加入询价篮。可在通知中撤销本次操作。',
    '暂无可供货的 SKU',
  ],
  en: [
    'Grid',
    'List',
    'Specifications',
    'Undo',
    'Added',
    'Addition undone',
    'Switch views and add a SKU at its minimum quantity. Undo from the notification.',
    'No available SKUs',
  ],
  th: [
    'ตารางภาพ',
    'รายการ',
    'สเปก',
    'เลิกทำ',
    'เพิ่มแล้ว',
    'เลิกทำแล้ว',
    'เลือกมุมมองและเพิ่ม SKU ตามจำนวนขั้นต่ำ ยกเลิกได้จากการแจ้งเตือน',
    'ไม่มี SKU ที่พร้อมจำหน่าย',
  ],
  ar: [
    'شبكة',
    'قائمة',
    'المواصفات',
    'تراجع',
    'تمت الإضافة',
    'تم التراجع',
    'غيّر العرض وأضف الحد الأدنى لكل صنف. يمكنك التراجع من الإشعار.',
    'لا توجد أصناف متاحة',
  ],
}
type ProductView = {
  id: number
  model: string
  slug: string
  name: string
  src?: string
  moq: number
  skus: WheelSku[]
}
export function ProductViews({
  products,
  locale,
  title,
}: {
  products: ProductView[]
  locale: Locale
  title: string
}) {
  const [view, setView] = useState('grid')
  const [chosen, choose] = useState<Record<number, string>>({})
  const t = basketCopy[locale]
  const [grid, list, table, , , , intro, empty] = words[locale]
  function add(p: ProductView, s: WheelSku) {
    const item = {
      productId: p.id,
      locale,
      model: p.model,
      name: p.name,
      slug: p.slug,
      moq: p.moq,
      quantity: p.moq,
      ...skuLine(s),
      skuSummary: skuSummary(s, locale),
    }
    return <AddToBasket key={s.code} item={item} />
  }
  return (
    <section data-testid="product-views" className="grid min-w-0 gap-5">
      <header className="grid gap-3">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <p className="text-sm text-neutral-600">{intro}</p>
        <SegmentedControl value={view} onChange={setView} label={title} layout="fill">
          <SegmentedControlItem value="grid" label={grid} />
          <SegmentedControlItem value="list" label={list} />
          <SegmentedControlItem value="table" label={table} />
        </SegmentedControl>
      </header>
      {!products.length ? (
        <p>{empty}</p>
      ) : view === 'table' ? (
        <section className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-100">
              <tr>
                {['SKU', t.detail, 'MOQ', t.title].map((x) => (
                  <th scope="col" key={x} className="p-3 text-start">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.flatMap((p) =>
                p.skus.map((s) => (
                  <tr key={p.id + '-' + s.code} className="border-b border-neutral-200">
                    <th scope="row" className="whitespace-nowrap p-3 text-start">
                      <a
                        className="underline"
                        href={
                          '/' +
                          locale +
                          '/products/' +
                          p.slug +
                          '?sku=' +
                          encodeURIComponent(s.code)
                        }
                      >
                        {s.code}
                      </a>
                    </th>
                    <td className="min-w-48 p-3" dir="auto">
                      {skuSummary(s, locale)}
                    </td>
                    <td className="p-3">{p.moq}</td>
                    <td className="min-w-40 p-3">{add(p, s)}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </section>
      ) : (
        <section
          className={
            view === 'grid' ? 'grid gap-5 sm:grid-cols-2' : 'grid divide-y divide-neutral-200'
          }
        >
          {products.map((p) => {
            const s = p.skus.find((row) => row.code === chosen[p.id]) ?? p.skus[0]
            return (
              <article
                key={p.id}
                className={
                  view === 'grid'
                    ? 'grid min-w-0 content-start gap-3'
                    : 'grid min-w-0 items-center gap-4 py-5 sm:grid-cols-3'
                }
              >
                {p.src && (
                  <img
                    src={p.src}
                    alt={p.name}
                    loading="lazy"
                    className="aspect-video w-full rounded-xl object-cover"
                  />
                )}
                <section className="min-w-0">
                  <a
                    className="font-semibold hover:underline"
                    href={
                      '/' + locale + '/products/' + p.slug + '?sku=' + encodeURIComponent(s.code)
                    }
                  >
                    {p.name} ↗
                  </a>
                  <SkuPicker
                    locale={locale}
                    current={s}
                    rows={p.skus}
                    onChange={(code) => choose((prev) => ({ ...prev, [p.id]: code }))}
                  />
                </section>
                <section>
                  <small>MOQ · {p.moq}</small>
                  {add(p, s)}
                </section>
              </article>
            )
          })}
        </section>
      )}
    </section>
  )
}
