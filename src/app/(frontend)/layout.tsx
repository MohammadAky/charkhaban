import type { Metadata } from 'next'

import localFont from 'next/font/local'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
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
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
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
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
}
