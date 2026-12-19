import { postgresAdapter } from '@payloadcms/db-postgres'
import sharp from 'sharp'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { Products } from './collections/Products'
import { ProductCategories } from './collections/ProductCategories'
import { Projects } from './collections/Projects'
import { Customers } from './collections/Customers'
import { InquirySubmissions } from './collections/InquirySubmissions'
import { InquiryLimits } from './collections/InquiryLimits'
import { SiteSettings } from './globals/SiteSettings'
import { Footer } from './globals/Footer/config'
import { Header } from './globals/Header/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/cms/fields/defaultLexical'
import { adminOnly, canPublish, canRunJobs } from './access/roles'
import { getServerSideURL } from '@/utilities/getURL'
import { configureEmail } from './email'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    importMap: {
      baseDir: path.resolve(dirname, '..'),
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
  localization: { locales: ['fa', 'en'], defaultLocale: 'fa', fallback: false },
  db: postgresAdapter({
    migrationDir: path.resolve(dirname, 'migrations'),
    push: process.env.NODE_ENV !== 'production',
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  collections: [Pages, Posts, Media, Categories, Users, Products, ProductCategories, Projects, Customers, InquirySubmissions, InquiryLimits],
  cors: [getServerSideURL()].filter(Boolean),
  email: configureEmail(),
  globals: [Header, Footer, SiteSettings],
  plugins,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, '../payload-types.ts'),
  },
  jobs: {
    access: { run: canRunJobs, queue: canPublish, cancel: adminOnly },
    tasks: [],
  },
})
