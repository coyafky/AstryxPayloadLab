'use client'

import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { TextInput } from '@astryxdesign/core/TextInput'
import { useBasket } from '@/components/basket/Basket'
import { basketCopy } from '@/domain/procurement/basketCopy'
import { record } from '@/components/journey/session'
import { finishLabel } from '@/domain/procurement/wheelSku'
import { batchPlan, matrixRows, matrixTitle, type MatrixProduct } from '@/domain/procurement/skuMatrix'

const copy = {
  zh: [
    '尺寸与孔距',
    '每个 SKU 起订',
    '— 表示暂无可供规格',
    '清空数量',
    '批量加入询价篮',
    '请输入达到起订量的整数，或留空。',
    '已加入',
    '已选',
    '请核对标出的数量。',
  ],
  en: [
    'Size and PCD',
    'Minimum per SKU',
    '— Unavailable',
    'Clear quantities',
    'Add selection to quote',
    'Enter a whole number at or above the minimum, or leave blank.',
    'Added',
    'Selected',
    'Check highlighted quantities.',
  ],
  th: [
    'ขนาดและ PCD',
    'ขั้นต่ำต่อ SKU',
    '— ไม่มีสินค้า',
    'ล้างจำนวน',
    'เพิ่มรายการลงตะกร้าใบเสนอราคา',
    'กรอกจำนวนเต็มตามขั้นต่ำหรือเว้นว่าง',
    'เพิ่มแล้ว',
    'เลือกแล้ว',
    'ตรวจสอบจำนวนที่ทำเครื่องหมายไว้',
  ],
  ar: [
    'المقاس وتباعد الثقوب',
    'الحد الأدنى لكل صنف',
    '— غير متاح',
    'مسح الكميات',
    'إضافة المحدد إلى سلة التسعير',
    'أدخل عدداً صحيحاً لا يقل عن الحد الأدنى أو اترك الحقل فارغاً.',
    'تمت الإضافة',
    'المحدد',
    'تحقق من الكميات المميزة.',
  ],
}

export function SkuMatrix({ product }: { product: MatrixProduct }) {
  const { locale, moq, skus, productId } = product
  const [spec, min, missing, clear, add, hint, , selected, check] = copy[locale]
  const t = basketCopy[locale]
  const { items, ready, save, volatile } = useBasket()
  const [values, setValues] = useState(new Map<string, string>())
  const { rows, finishes } = matrixRows(skus)
  const plan = batchPlan(product, values, items)
  const summary = (label: string, count: number, units: number) =>
    label + ' ' + count + ' SKU · ' + t.total + ' ' + units
  function commit() {
    if (!ready || !plan.next) return
    save(plan.next, {
      locale,
      label: (product.model || product.name) + ' · ' + summary('', plan.count, plan.units),
    })
    record(productId)
    setValues(new Map())
  }
  return (
    <section
      id="sku-matrix"
      data-testid="sku-matrix"
      aria-labelledby="matrix-title"
      className="mt-8 scroll-mt-24 overflow-hidden rounded-2xl border border-neutral-200 bg-white"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 p-5">
        <section>
          <h2 id="matrix-title" className="text-xl font-semibold">
            {matrixTitle[locale]}
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            {min} <strong>{moq}</strong> · {missing}
          </p>
        </section>
        <Button
          size="sm"
          variant="secondary"
          isDisabled={!values.size}
          label={clear}
          onClick={() => {
            setValues(new Map())
          }}
        />
      </header>
      <section className="overflow-x-auto" tabIndex={0} aria-label={matrixTitle[locale]}>
        <table className="w-full text-start text-sm tabular-nums" aria-labelledby="matrix-title">
          <thead className="bg-neutral-100">
            <tr>
              <th
                className="sticky start-0 z-10 bg-neutral-100 min-w-28 px-2 sm:px-4 py-3 text-start"
                scope="col"
              >
                {spec}
              </th>
              {finishes.map((f) => (
                <th key={f} scope="col" className="px-1 sm:px-3 py-3 text-center">
                  {finishLabel(f, locale)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([key, row]) => {
              const [s] = Array.from(row.values())[0]
              return (
                <tr key={key} className="border-t border-neutral-200">
                  <th
                    scope="row"
                    className="sticky start-0 z-10 bg-white px-2 sm:px-4 py-4 text-start"
                  >
                    <bdi dir="ltr" className="whitespace-nowrap">
                      {s.diameter}″ × {s.widthJ}
                    </bdi>
                    <small
                      dir="ltr"
                      className="mt-1 block text-start text-xs font-normal text-neutral-600"
                    >
                      PCD {s.pcd} · ET {s.offset}
                    </small>
                  </th>
                  {finishes.map((f) => (
                    <td key={f} className="px-1 sm:px-3 py-3 text-center">
                      {row.get(f)?.map((sku) => (
                        <section key={sku.code} className="mx-auto grid w-24 sm:w-36 gap-1 py-1">
                          <TextInput
                            width="100%"
                            size="sm"
                            label={t.qty + ' ' + sku.code}
                            isLabelHidden
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder="0"
                            htmlName={'qty-' + sku.code}
                            value={values.get(sku.code) ?? ''}
                            status={
                              plan.invalid.has(sku.code)
                                ? { type: 'error', message: hint }
                                : undefined
                            }
                            onChange={(v) => {
                              setValues((prev) => {
                                const next = new Map(prev)
                                if (v) next.set(sku.code, v)
                                else next.delete(sku.code)
                                return next
                              })
                            }}
                          />
                          <bdi className="break-words text-xs text-neutral-600">{sku.code}</bdi>
                        </section>
                      )) ?? <small className="text-neutral-400">—</small>}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 bg-neutral-50 p-5">
        <section aria-live="polite" className="text-sm font-medium tabular-nums">
          {summary(selected, plan.count, plan.units)}
          {plan.invalid.size > 0 && (
            <p role="alert" className="text-red-700">
              {check}
            </p>
          )}
          {plan.overLimit && (
            <p role="alert" className="text-red-700">
              {t.limit}
            </p>
          )}
          {volatile && <p role="alert">{t.storage}</p>}
        </section>
        <section className="flex flex-wrap items-center gap-4">
          {items.length > 0 && (
            <a href={'/' + locale + '/rfq/basket'} className="text-sm underline">
              {t.title} ({items.length})
            </a>
          )}
          <Button
            label={add}
            data-testid="matrix-add"
            isDisabled={!ready || !plan.next}
            onClick={commit}
          />
        </section>
      </footer>
    </section>
  )
}
