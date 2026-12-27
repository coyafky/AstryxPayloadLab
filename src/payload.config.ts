import { adminTranslations } from './utilities/adminTranslations'
import { zh } from '@payloadcms/translations/languages/zh'
import { en } from '@payloadcms/translations/languages/en'
import { th } from '@payloadcms/translations/languages/th'
import { ar } from '@payloadcms/translations/languages/ar'
import { InquiryNotifications } from './globals/InquiryNotifications'
import { mailAdapter } from './utilities/inquiryEmail'
import { BuyerTools } from './globals/BuyerTools'
import { Campaigns, CatalogLeads } from './collections/Campaigns'
import { FloatingTools } from './globals/FloatingTools'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { TranslationReviews } from './collections/TranslationReviews'
import { Categories } from './collections/Categories'
import { Inquiries } from './collections/Inquiries'
import { Media } from './collections/Media'
import { PageMeta } from './collections/PageMeta'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { ProductCategories } from './collections/ProductCategories'
import { Products } from './collections/Products'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  email: mailAdapter,
  admin: {
    components: {
      actions: ['@/components/InquiryAlerts'],
      beforeNavLinks: [
        '@/components/admin/translations/Nav',
        '@/components/admin/seo/Nav',
        '@/components/admin/journeys/Nav',
      ],
      views: {
        journeys: { path: '/journeys', exact: true, Component: '@/components/admin/journeys/View' },
        seo: { path: '/seo', exact: true, Component: '@/components/admin/seo/View' },
        translations: {
          path: '/translations',
          exact: true,
          Component: '@/components/admin/translations/View',
        },
      },
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: ['@/components/BeforeDashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
    },
  }),
  collections: [
    Pages,
    Posts,
    Products,
    ProductCategories,
    Media,
    Categories,
    Users,
    Inquiries,
    PageMeta,
    TranslationReviews,
    Campaigns,
    CatalogLeads,
  ],
  i18n: {
    translations: adminTranslations,
    supportedLanguages: { zh, en, th, ar },
    fallbackLanguage: 'zh',
  },
  localization: {
    locales: [
      { code: 'en', label: 'English' },
      { code: 'zh', label: '简体中文' },
      { code: 'th', label: 'ไทย' },
      { code: 'ar', label: 'العربية', rtl: true },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  cors: [getServerSideURL()].filter(Boolean),
  globals: [SiteSettings, Header, Footer, FloatingTools, InquiryNotifications, BuyerTools],
  plugins,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
