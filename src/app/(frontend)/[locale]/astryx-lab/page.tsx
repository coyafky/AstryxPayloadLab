import config from '@payload-config'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { Carousel } from '@astryxdesign/core/Carousel'
import Link from 'next/link'
import { getPayload } from 'payload'

import { Media } from '@/components/Media'
import { SiteShell } from '@/components/nav/SiteShell'
import {
  dirOf,
  localeLabels,
  locales,
  normalizeLocale,
  type Locale,
} from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'
import { AstryxLabActions } from './AstryxLabActions'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  return buildPageMetadata({
    route: 'astryx-lab',
    locale,
    fallbackTitle: 'Astryx × Payload Lab',
    fallbackDescription:
      'Feasibility lab: Payload content rendered with Astryx components in Next.js.',
    path: `/${locale}/astryx-lab`,
  })
}

const copy: Record<
  Locale,
  {
    languageLabel: string
    labEyebrow: string
    heading: string
    intro: string
    carouselEyebrow: string
    carouselHeading: string
    carouselLabel: string
    imageCount: (count: number) => string
    productEyebrow: string
    noProduct: string
    noProductHint: string
    openProducts: string
    requestQuote: string
    viewDetails: string
    uiEyebrow: string
    uiHeading: string
    uiIntro: string
    openAdmin: string
    pipelineEyebrow: string
    pipelineHeading: string
    pipelineSteps: [string, string, string]
    updated: (value: string) => string
  }
> = {
  en: {
    languageLabel: 'Language',
    labEyebrow: 'Feasibility lab',
    heading: 'Payload content, rendered with Astryx',
    intro:
      'This route is a Server Component. It reads a product from Payload through the Local API and renders it with Astryx cards, buttons, and the neutral theme.',
    carouselEyebrow: 'Payload Media · Astryx Carousel',
    carouselHeading: 'Uploaded images',
    carouselLabel: 'Twitter Inbox uploaded images',
    imageCount: (count) => `${count} images in Payload Media`,
    productEyebrow: 'Payload product',
    noProduct: 'No product seeded yet',
    noProductHint: 'Run the Payload seed to create a demo product, then reload this page.',
    openProducts: 'Open products in Payload Admin',
    requestQuote: 'Request a quote',
    viewDetails: 'View details',
    uiEyebrow: 'Astryx UI',
    uiHeading: 'Buttons and cards',
    uiIntro:
      "The link button below is rendered from the Server Component with Astryx's LinkProvider. The interactive button lives in a Client Component.",
    openAdmin: 'Open Payload Admin',
    pipelineEyebrow: 'Pipeline',
    pipelineHeading: 'Payload → Next.js → Astryx',
    pipelineSteps: [
      'Payload stores the product and media in SQLite and the local media folder.',
      'Next.js reads the product in a Server Component.',
      'Astryx renders the card, image, and buttons.',
    ],
    updated: (value) => `Product updated: ${value}`,
  },
  zh: {
    languageLabel: '语言',
    labEyebrow: '可行性实验',
    heading: 'Payload 内容，用 Astryx 渲染',
    intro:
      '这个页面是 Server Component：通过 Payload Local API 按当前语言读取产品，再用 Astryx 的卡片、按钮和主题渲染。',
    carouselEyebrow: 'Payload Media · Astryx 轮播',
    carouselHeading: '已上传的图片',
    carouselLabel: 'Twitter Inbox 已上传图片',
    imageCount: (count) => `Payload Media 中共 ${count} 张图片`,
    productEyebrow: 'Payload 产品',
    noProduct: '还没有种子产品',
    noProductHint: '先运行 Payload 的种子脚本创建演示产品，再刷新本页。',
    openProducts: '在 Payload Admin 打开产品列表',
    requestQuote: '获取报价',
    viewDetails: '查看详情',
    uiEyebrow: 'Astryx 组件',
    uiHeading: '按钮与卡片',
    uiIntro:
      '下方链接按钮由 Server Component 结合 Astryx LinkProvider 渲染；交互按钮位于 Client Component 中。',
    openAdmin: '打开 Payload Admin',
    pipelineEyebrow: '数据流',
    pipelineHeading: 'Payload → Next.js → Astryx',
    pipelineSteps: [
      'Payload 在 SQLite 和本地媒体目录中保存产品与图片。',
      'Next.js 在 Server Component 中读取产品。',
      'Astryx 负责渲染卡片、图片和按钮。',
    ],
    updated: (value) => `产品更新时间：${value}`,
  },
  th: {
    languageLabel: 'ภาษา',
    labEyebrow: 'ห้องทดลองความเป็นไปได้',
    heading: 'เนื้อหาจาก Payload เรนเดอร์ด้วย Astryx',
    intro:
      'หน้านี้เป็น Server Component: อ่านข้อมูลสินค้าจาก Payload ตามภาษาที่เลือกผ่าน Local API แล้วแสดงผลด้วยการ์ด ปุ่ม และธีมของ Astryx',
    carouselEyebrow: 'Payload Media · Astryx Carousel',
    carouselHeading: 'รูปภาพที่อัปโหลด',
    carouselLabel: 'รูปภาพที่อัปโหลดใน Twitter Inbox',
    imageCount: (count) => `มีรูปภาพ ${count} รูปใน Payload Media`,
    productEyebrow: 'สินค้าใน Payload',
    noProduct: 'ยังไม่มีสินค้าตัวอย่าง',
    noProductHint: 'รันสคริปต์ seed ของ Payload เพื่อสร้างสินค้าตัวอย่าง แล้วรีเฟรชหน้านี้',
    openProducts: 'เปิดรายการสินค้าใน Payload Admin',
    requestQuote: 'ขอใบเสนอราคา',
    viewDetails: 'ดูรายละเอียด',
    uiEyebrow: 'Astryx UI',
    uiHeading: 'ปุ่มและการ์ด',
    uiIntro:
      'ปุ่มลิงก์ด้านล่างเรนเดอร์จาก Server Component ด้วย LinkProvider ของ Astryx ส่วนปุ่มโต้ตอบอยู่ใน Client Component',
    openAdmin: 'เปิด Payload Admin',
    pipelineEyebrow: 'ไปป์ไลน์',
    pipelineHeading: 'Payload → Next.js → Astryx',
    pipelineSteps: [
      'Payload เก็บสินค้าและสื่อใน SQLite และโฟลเดอร์สื่อภายในเครื่อง',
      'Next.js อ่านข้อมูลสินค้าใน Server Component',
      'Astryx เรนเดอร์การ์ด รูปภาพ และปุ่ม',
    ],
    updated: (value) => `อัปเดตสินค้าเมื่อ: ${value}`,
  },
  ar: {
    languageLabel: 'اللغة',
    labEyebrow: 'مختبر الجدوى',
    heading: 'محتوى Payload يُعرض باستخدام Astryx',
    intro:
      'هذا المسار مكوّن خادم (Server Component): يقرأ المنتج من Payload عبر Local API بحسب اللغة المختارة، ثم يعرضه باستخدام بطاقات وأزرار وسمة Astryx.',
    carouselEyebrow: 'Payload Media · Astryx Carousel',
    carouselHeading: 'الصور المرفوعة',
    carouselLabel: 'صور Twitter Inbox المرفوعة',
    imageCount: (count) => `${count} صور في Payload Media`,
    productEyebrow: 'منتج Payload',
    noProduct: 'لا يوجد منتج تجريبي بعد',
    noProductHint: 'شغّل سكربت seed الخاص بـ Payload لإنشاء منتج تجريبي ثم أعد تحميل الصفحة.',
    openProducts: 'فتح المنتجات في Payload Admin',
    requestQuote: 'طلب عرض سعر',
    viewDetails: 'عرض التفاصيل',
    uiEyebrow: 'واجهة Astryx',
    uiHeading: 'الأزرار والبطاقات',
    uiIntro:
      'زر الرابط أدناه يُعرض من Server Component عبر LinkProvider في Astryx، أما الزر التفاعلي فيعيش داخل Client Component.',
    openAdmin: 'فتح Payload Admin',
    pipelineEyebrow: 'خط المعالجة',
    pipelineHeading: 'Payload → Next.js → Astryx',
    pipelineSteps: [
      'يخزّن Payload المنتج والوسائط في SQLite ومجلد الوسائط المحلي.',
      'يقرأ Next.js المنتج داخل Server Component.',
      'يعرض Astryx البطاقة والصورة والأزرار.',
    ],
    updated: (value) => `آخر تحديث للمنتج: ${value}`,
  },
}

export default async function AstryxLabPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const t = copy[locale]
  const dir = dirOf(locale)

  const payload = await getPayload({ config })
  // Keep the original Astryx demo product featured even after adding more
  // catalog items for site-wide search; fall back to the oldest product.
  const featuredResult = await payload.find({
    collection: 'products',
    depth: 2,
    limit: 1,
    where: { model: { equals: 'LAB-01' } },
    locale,
  })
  const featuredProduct =
    featuredResult.docs[0] ??
    (
      await payload.find({
        collection: 'products',
        depth: 2,
        limit: 1,
        sort: 'createdAt',
        locale,
      })
    ).docs[0]
  const product = featuredProduct

  const { docs: carouselMedia } = await payload.find({
    collection: 'media',
    where: { alt: { like: 'Twitter Inbox image ' } },
    sort: 'alt',
    limit: 100,
    depth: 0,
  })

  return (
    <SiteShell locale={locale} pagePath="/astryx-lab">
      <div className="container py-10 md:py-16" lang={locale} dir={dir}>
      <nav
        aria-label={t.languageLabel}
        className="mb-8 flex flex-wrap items-center gap-2 text-sm"
        lang={locale}
      >
        <span className="mr-1 opacity-60">{t.languageLabel}</span>
        {locales.map((item) => {
          const active = item === locale
          return (
            <a
              key={item}
              href={`/${item}/astryx-lab`}
              hrefLang={item}
              lang={item}
              aria-current={active ? 'page' : undefined}
              className={
                active
                  ? 'rounded-full border border-black bg-black px-3 py-1 font-semibold text-white'
                  : 'rounded-full border px-3 py-1 opacity-70 hover:opacity-100'
              }
            >
              {localeLabels[item]}
            </a>
          )
        })}
      </nav>

      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-sm font-medium uppercase tracking-wide">{t.labEyebrow}</p>
        <h1 className="text-3xl font-semibold md:text-4xl">{t.heading}</h1>
        <p className="mt-4 text-base opacity-75">{t.intro}</p>
      </header>

      <section className="mb-12" aria-labelledby="carousel-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide">{t.carouselEyebrow}</p>
            <h2 id="carousel-heading" className="text-2xl font-semibold">
              {t.carouselHeading}
            </h2>
          </div>
          <p className="text-sm opacity-60">{t.imageCount(carouselMedia.length)}</p>
        </div>

        {carouselMedia.length > 0 ? (
          <Card elevation="low" padding={4}>
            <Carousel gap={1.5} hasButtons hasLoop hasSnap label={t.carouselLabel}>
              {carouselMedia.map((item, index) => (
                <figure key={item.id} className="m-0 w-[240px] shrink-0 sm:w-[300px]">
                  <div className="overflow-hidden rounded-xl bg-neutral-100">
                    {item.url ? (
                      <img
                        src={item.url}
                        alt={item.alt ?? ''}
                        width={300}
                        height={300}
                        loading={index < 2 ? 'eager' : 'lazy'}
                        className="aspect-square h-auto w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <figcaption className="mt-2 truncate text-xs opacity-70">
                    {item.filename}
                  </figcaption>
                </figure>
              ))}
            </Carousel>
          </Card>
        ) : (
          <p className="text-sm opacity-70">
            No carousel media found. Run `node --env-file=.env --import tsx
            scripts/upload-carousel-media.ts`.
          </p>
        )}
      </section>

      <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card elevation="low" padding={0}>
          {product?.image && typeof product.image === 'object' ? (
            <Media
              imgClassName="h-56 w-full object-cover"
              pictureClassName="block"
              resource={product.image}
            />
          ) : (
            <div className="flex h-56 items-center justify-center bg-neutral-100">
              No product image
            </div>
          )}
          <div className="flex flex-col gap-3 p-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide">{t.productEyebrow}</p>
              <h2 className="mt-1 text-xl font-semibold">{product?.name ?? t.noProduct}</h2>
            </div>
            <p className="text-sm opacity-75">
              {product?.description ?? t.noProductHint}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                href={`/${locale}/rfq${product ? `?product=${product.id}` : ''}`}
                label={t.requestQuote}
                size="sm"
                variant="primary"
                data-testid="request-quote"
              />
              {product?.slug ? (
                <Button
                  href={`/${locale}/products/${product.slug}`}
                  label={t.viewDetails}
                  size="sm"
                  variant="secondary"
                  data-testid="view-product-details"
                />
              ) : null}
              <Button
                href="/admin/collections/products"
                label={t.openProducts}
                size="sm"
                variant="secondary"
              />
            </div>
          </div>
        </Card>

        <Card elevation="low" padding={6}>
          <div className="flex h-full flex-col gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide">{t.uiEyebrow}</p>
              <h2 className="mt-1 text-xl font-semibold">{t.uiHeading}</h2>
            </div>
            <p className="text-sm opacity-75">{t.uiIntro}</p>
            <div className="flex flex-col gap-3">
              <Button href="/admin" label={t.openAdmin} variant="primary" />
              <AstryxLabActions />
            </div>
          </div>
        </Card>

        <Card elevation="low" padding={6} variant="muted">
          <div className="flex h-full flex-col gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide">{t.pipelineEyebrow}</p>
              <h2 className="mt-1 text-xl font-semibold">{t.pipelineHeading}</h2>
            </div>
            <ol className="list-decimal space-y-2 ps-5 text-sm opacity-75">
              {t.pipelineSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {product?.updatedAt ? (
              <p className="text-xs opacity-60">
                {t.updated(new Date(product.updatedAt).toLocaleString(locale))}
              </p>
            ) : null}
          </div>
        </Card>
      </section>
      </div>
    </SiteShell>
  )
}
