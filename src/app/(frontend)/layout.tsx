import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { draftMode } from 'next/headers'
import { AdminBar } from '@/components/AdminBar'
import { BackToTop } from '@/components/site/BackToTop'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { getDictionary } from '@/lib/i18n'
import { getSiteSettings } from '@/lib/queries/catalog'
import { ThemeProvider } from '@/providers/Theme'
import { InitTheme } from '@/providers/Theme/InitTheme'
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
  return <html className={vazirmatn.variable} lang="fa" dir="rtl" data-theme="light" suppressHydrationWarning>
    <head>
      <InitTheme />
    </head>
    <body className={vazirmatn.className}>
      <ThemeProvider>
        <a className="site-skip" href="#main-content">{labels.skipToContent}</a>
        {isEnabled && <AdminBar adminBarProps={{ preview: true }} />}
        <Header />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Footer settings={settings} />
        <BackToTop label={labels.backToTop} />
      </ThemeProvider>
    </body>
  </html>
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  applicationName: labels.brandName,
  icons: { icon: '/brand/logo.png' },
}
