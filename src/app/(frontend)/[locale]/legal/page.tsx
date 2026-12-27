import { Button } from '@astryxdesign/core/Button'

import { SiteShell } from '@/components/nav/SiteShell'
import { normalizeLocale, type Locale } from '@/utilities/locales'
import { buildPageMetadata } from '@/utilities/pageMeta'

type Args = {
  params: Promise<{ locale: string }>
}

type LegalCopy = {
  eyebrow: string
  heading: string
  intro: string
  back: string
  sections: {
    id: 'privacy' | 'terms' | 'cookies'
    title: string
    body: string
  }[]
}

const copy: Record<Locale, LegalCopy> = {
  en: {
    eyebrow: 'Legal & privacy',
    heading: 'Legal information',
    intro:
      'Demo legal placeholder for the Meridian B2B site. Replace these notes with counsel-reviewed policies before production.',
    back: 'Back to navigation lab',
    sections: [
      {
        id: 'privacy',
        title: 'Privacy Policy',
        body: 'Details submitted through the RFQ form (name, company, email, phone, country, quantity and message) are stored in Payload only to respond to the inquiry. This demo stores data locally in SQLite and does not send marketing email.',
      },
      {
        id: 'terms',
        title: 'Terms of Use',
        body: 'Meridian is a fictional brand used for the Astryx × Payload experiment. Product names, specifications, factory details and external channel links are demo content and are not commercial offers.',
      },
      {
        id: 'cookies',
        title: 'Cookie Settings',
        body: 'This demo uses only essential cookies needed for admin sessions and locale navigation. No advertising or third-party analytics cookies are configured.',
      },
    ],
  },
  zh: {
    eyebrow: '法律与隐私',
    heading: '法律信息',
    intro: 'Meridian B2B 演示站的法律占位内容。正式上线前请替换为经法务审阅的正式政策。',
    back: '返回导航实验页',
    sections: [
      {
        id: 'privacy',
        title: '隐私政策',
        body: '通过 RFQ 表单提交的信息（姓名、公司、邮箱、电话、国家、数量与需求描述）仅存储在 Payload 中用于回复询盘。本演示只在本地 SQLite 存储数据，不发送营销邮件。',
      },
      {
        id: 'terms',
        title: '使用条款',
        body: 'Meridian 是用于 Astryx × Payload 实验的虚构品牌。产品名称、规格、工厂信息与外部渠道链接均为演示内容，不构成商业要约。',
      },
      {
        id: 'cookies',
        title: 'Cookie 设置',
        body: '本演示仅使用管理员会话与语言导航所需的必要 Cookie，未配置广告或第三方分析 Cookie。',
      },
    ],
  },
  th: {
    eyebrow: 'กฎหมายและความเป็นส่วนตัว',
    heading: 'ข้อมูลทางกฎหมาย',
    intro:
      'ข้อความกฎหมายตัวอย่างสำหรับเว็บไซต์ Meridian B2B โปรดแทนที่ด้วยนโยบายที่ผ่านการตรวจสอบทางกฎหมายก่อนใช้งานจริง',
    back: 'กลับไปหน้าการทดลองการนำทาง',
    sections: [
      {
        id: 'privacy',
        title: 'นโยบายความเป็นส่วนตัว',
        body: 'ข้อมูลที่ส่งผ่านฟอร์ม RFQ (ชื่อ บริษัท อีเมล โทรศัพท์ ประเทศ จำนวน และรายละเอียด) ถูกจัดเก็บใน Payload เพื่อตอบกลับคำขอเท่านั้น เดโมนี้เก็บข้อมูลใน SQLite ภายในเครื่องและไม่ส่งอีเมลการตลาด',
      },
      {
        id: 'terms',
        title: 'ข้อกำหนดการใช้งาน',
        body: 'Meridian เป็นแบรนด์สมมติสำหรับการทดลอง Astryx × Payload ชื่อสินค้า ข้อมูลจำเพาะ รายละเอียดโรงงาน และลิงก์ช่องทางภายนอกเป็นเนื้อหาสาธิตและไม่ถือเป็นข้อเสนอทางการค้า',
      },
      {
        id: 'cookies',
        title: 'การตั้งค่าคุกกี้',
        body: 'เดโมนี้ใช้เฉพาะคุกกี้ที่จำเป็นสำหรับเซสชันผู้ดูแลระบบและการนำทางภาษา ไม่มีการตั้งค่าคุกกี้โฆษณาหรือวิเคราะห์ของบุคคลที่สาม',
      },
    ],
  },
  ar: {
    eyebrow: 'القانون والخصوصية',
    heading: 'معلومات قانونية',
    intro:
      'نص قانوني تجريبي لموقع Meridian B2B. استبدل هذه الملاحظات بسياسات مراجعة قانونيًا قبل الإطلاق الرسمي.',
    back: 'العودة إلى مختبر التنقل',
    sections: [
      {
        id: 'privacy',
        title: 'سياسة الخصوصية',
        body: 'تُخزَّن البيانات المرسلة عبر نموذج RFQ (الاسم والشركة والبريد الإلكتروني والهاتف والدولة والكمية والرسالة) في Payload فقط للرد على الاستفسار. يحفظ هذا العرض التجريبي البيانات محليًا في SQLite ولا يرسل بريدًا تسويقيًا.',
      },
      {
        id: 'terms',
        title: 'شروط الاستخدام',
        body: 'Meridian علامة تجارية خيالية لتجربة Astryx × Payload. أسماء المنتجات والمواصفات وتفاصيل المصنع وروابط القنوات الخارجية محتوى تجريبي وليست عروضًا تجارية.',
      },
      {
        id: 'cookies',
        title: 'إعدادات ملفات تعريف الارتباط',
        body: 'يستخدم هذا العرض فقط ملفات تعريف الارتباط الضرورية لجلسات المسؤول وتنقل اللغة. لا توجد ملفات تعريف ارتباط إعلانية أو تحليلية تابعة لجهات خارجية.',
      },
    ],
  },
}

export async function generateMetadata({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  return buildPageMetadata({
    route: 'legal',
    locale,
    fallbackTitle: `${copy[locale].heading} · Meridian`,
    fallbackDescription: copy[locale].intro,
    path: `/${locale}/legal`,
  })
}

export default async function LegalPage({ params }: Args) {
  const { locale: localeParam } = await params
  const locale = normalizeLocale(localeParam)
  const t = copy[locale]

  return (
    <SiteShell locale={locale} pagePath="/legal">
      <div className="container py-10 md:py-16">
        <header className="max-w-3xl">
          <p className="mb-2 text-sm font-medium uppercase tracking-wide">{t.eyebrow}</p>
          <h1 className="text-3xl font-semibold md:text-4xl">{t.heading}</h1>
          <p className="mt-4 text-base opacity-75">{t.intro}</p>
          <div className="mt-6">
            <Button href={`/${locale}/nav-lab`} label={t.back} variant="secondary" />
          </div>
        </header>

        <div className="mt-10 flex max-w-3xl flex-col gap-8">
          {t.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="text-xl font-semibold">{section.title}</h2>
              <p className="mt-3 text-sm leading-relaxed opacity-75">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </SiteShell>
  )
}
