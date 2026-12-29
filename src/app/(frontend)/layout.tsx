import type { Metadata } from 'next'

import localFont from 'next/font/local'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { AnalyticsConsent } from '@/components/site/AnalyticsConsent'
import { BackToTop } from '@/components/site/BackToTop'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'
import { copy } from '@/lib/site'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'

const vazirmatn = localFont({
  src: '../../../public/fonts/Vazirmatn.woff2',
  variable: '--font-geist-sans',
  display: 'swap',
})

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html className={vazirmatn.variable} lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <InitTheme />
      </head>
      <body className={vazirmatn.className}>
        <Providers>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />

          <a className="site-skip" href="#main-content">{copy.skipToContent}</a>
          <Header />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer />
          <BackToTop label={copy.backToTop} />
          {!isEnabled && <AnalyticsConsent id="GTM-N32ZHSTP" />}
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  verification: { google: 'rnYw5FGM6OTZxgZW6KaSZmgsSJeBHgATkQHJkRu9a3k' },
  icons: {
    icon: { url: '/favicon.ico?v=ab689df3', type: 'image/x-icon', sizes: '16x16 32x32 48x48 64x64' },
  },
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
}
