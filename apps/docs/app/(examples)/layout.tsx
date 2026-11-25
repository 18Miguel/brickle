import type { Metadata } from 'next'

import { ThemeScript } from '@/components/theme-script'

import './examples.css'

export const metadata: Metadata = {
  robots: { index: false }
}

function ExamplesLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="auto" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="m-0 box-border grid min-h-dvh place-items-center p-6">
        {children}
      </body>
    </html>
  )
}

export default ExamplesLayout
