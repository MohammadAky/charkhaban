import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { draftMode } from 'next/headers'
import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { getDictionary } from '@/lib/i18n'
import { getSiteSettings } from '@/lib/queries/catalog'
import { getServerSideURL } from '@/utilities/getURL'
import './globals.css'
import './site.css'

const vazirmatn = localFont({
  src: '../../../public/fonts/Vazirmatn.woff2',
  variable: '--font-geist-sans',
  display: 'swap',
  weight: '100 900',
})

const labels = getDictionary('fa')

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [{ isEnabled }, settings] = await Promise.all([draftMode(), getSiteSettings()])
  return <html className={vazirmatn.variable} lang="fa" dir="rtl" data-theme="light">
    <body className={vazirmatn.className}>
      <a className="site-skip" href="#main-content">{labels.skipToContent}</a>
      {isEnabled && <AdminBar adminBarProps={{ preview: true }} />}
      <Header />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <Footer settings={settings} />
    </body>
  </html>
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  applicationName: labels.brandName,
  icons: { icon: '/brand/logo.png' },
}
