import { cn } from 'cn'
import Link from 'next/link'

import { BrickleMark } from './brickle-mark'
import { ColorSchemeSwitch } from './color-scheme'
import { MobileNavigationTrigger } from './mobile-navigation'
import { REPOSITORY_URL } from './navigation'
import { SiteSearchTrigger } from './site-search'

function SiteHeader({ variant = 'bar' }: { variant?: 'bar' | 'chip' }) {
  const isChip = variant === 'chip'

  return (
    <header
      className={cn(
        'z-40 backdrop-blur-sm',
        isChip
          ? 'fixed inset-x-4 top-4 mx-auto max-w-3xl rounded-full border border-base-300 bg-base-100/90 shadow-sm'
          : 'sticky top-0 animate-surface bg-base-100/80 range-16 timeline-root'
      )}
    >
      <div
        className={cn(
          'mx-auto flex h-14 max-w-7xl items-center gap-2 sm:gap-4',
          isChip ? 'pr-2.5 pl-2.5 lg:pl-5' : 'px-4'
        )}
      >
        <MobileNavigationTrigger />

        <Link href="/" className="flex items-center gap-2 font-bold">
          <BrickleMark /> Brickle
        </Link>

        <nav className="ml-auto flex items-center text-sm sm:gap-1">
          <SiteSearchTrigger />
          <Link
            href="/docs/installation"
            className="rounded-lg px-2 py-1.5 hover:bg-base-200 sm:px-3"
          >
            Docs
          </Link>
          <a
            href={REPOSITORY_URL}
            className="rounded-lg px-3 py-1.5 hover:bg-base-200 max-sm:hidden"
          >
            GitHub
          </a>
          <ColorSchemeSwitch />
        </nav>
      </div>
    </header>
  )
}

export { SiteHeader }
