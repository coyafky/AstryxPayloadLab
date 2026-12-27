'use client'
import { useTranslation } from '@payloadcms/ui'
import { adminLabel } from '@/utilities/adminLabels'
import { Banner } from '@payloadcms/ui/elements/Banner'
import React from 'react'

import { SeedButton } from './SeedButton'
import './index.scss'

const baseClass = 'before-dashboard'

const languageLink = adminLabel(
  '设置界面语言',
  'Set interface language',
  'ตั้งค่าภาษาของระบบ',
  'تغيير لغة الواجهة',
)
const hint = adminLabel(
  '编辑页面或产品时，用右上角的「内容语言」切换译文。',
  'Use the content locale menu at the top right to edit translations.',
  'เลือกภาษาเนื้อหาที่มุมขวาบนเพื่อแก้ไขคำแปล',
  'اختر لغة المحتوى أعلى الصفحة لتعديل الترجمات.',
)
const templateHelp = adminLabel(
  '模板说明与演示数据（英文）',
  'Starter template and demo data',
  'คู่มือเทมเพลตและข้อมูลตัวอย่าง (ภาษาอังกฤษ)',
  'دليل القالب وبيانات تجريبية (بالإنجليزية)',
)
const BeforeDashboard: React.FC = () => {
  const { i18n } = useTranslation()
  const language = i18n.language as keyof typeof hint
  return (
    <section className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <a href="/admin/account">
          <strong>{languageLink[language]}</strong>
        </a>{' '}
        {hint[language]}
      </Banner>
      <details>
        <summary>{templateHelp[language]}</summary>
        Here&apos;s what to do next:
        <ul className={`${baseClass}__instructions`}>
          <li>
            <SeedButton />
            {' with a few pages, posts, and projects to jump-start your new site, then '}
            <a href="/" target="_blank">
              visit your website
            </a>
            {' to see the results.'}
          </li>
          <li>
            {'Modify your '}
            <a
              href="https://payloadcms.com/docs/configuration/collections"
              rel="noopener noreferrer"
              target="_blank"
            >
              collections
            </a>
            {' and add more '}
            <a
              href="https://payloadcms.com/docs/fields/overview"
              rel="noopener noreferrer"
              target="_blank"
            >
              fields
            </a>
            {' as needed. If you are new to Payload, we also recommend you check out the '}
            <a
              href="https://payloadcms.com/docs/getting-started/what-is-payload"
              rel="noopener noreferrer"
              target="_blank"
            >
              Getting Started
            </a>
            {' docs.'}
          </li>
          <li>
            Commit and push your changes to the repository to trigger a redeployment of your
            project.
          </li>
        </ul>
        {'Pro Tip: This block is a '}
        <a
          href="https://payloadcms.com/docs/custom-components/overview"
          rel="noopener noreferrer"
          target="_blank"
        >
          custom component
        </a>
        , you can remove it at any time by updating your <strong>payload.config</strong>.
      </details>
    </section>
  )
}

export default BeforeDashboard
