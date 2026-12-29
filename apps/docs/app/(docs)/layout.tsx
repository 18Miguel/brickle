import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

import { MobileNavigation } from '@/components/mobile-navigation'
import { SiteCursor } from '@/components/site-cursor'
import { SiteFooter } from '@/components/site-footer'
import { SiteSearch } from '@/components/site-search'
import { ThemeScript } from '@/components/theme-script'

import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin']
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin']
})

export const metadata: Metadata = {
  title: {
    default: 'Brickle: unstyled React components',
    template: '%s · Brickle'
  },
  description:
    'Unstyled, accessible React components built on the web platform. We lay the bricks, you bring the paint.'
}

function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      data-theme="auto"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <ThemeScript />
        <SiteCursor />
      </head>
      <body className="flex min-h-full flex-col">
        {children}
        <SiteFooter />
        <MobileNavigation />
        <SiteSearch />
        <Analytics />
      </body>
    </html>
  )
}

export default RootLayout
