import {
  Drawer,
  DrawerClose,
  DrawerHandle,
  DrawerTrigger
} from '@brickle/react/drawer'
import { cn } from 'cn'
import Link from 'next/link'

import { REPOSITORY_URL } from './navigation'
import { Sidebar } from './sidebar'
import { ThemeSwitch } from './theme'

const MOBILE_NAVIGATION_ID = 'mobile-navigation'

function BrickleMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-5 text-primary"
    >
      <rect x="2" y="6" width="14" height="5.5" rx="1.5" />
      <rect x="8" y="13.5" width="14" height="5.5" rx="1.5" />
    </svg>
  )
}

function SiteHeader() {
  return (
    <header
      className={cn(
        'sticky top-0 z-40 bg-base-100/80 backdrop-blur-sm',
        'animate-surface range-16 timeline-root'
      )}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
        <DrawerTrigger
          commandfor={MOBILE_NAVIGATION_ID}
          aria-label="Open navigation"
          className="flex size-9 items-center justify-center rounded-lg hover:bg-base-200 lg:hidden"
        >
          <span aria-hidden="true">☰</span>
        </DrawerTrigger>

        <Link href="/" className="flex items-center gap-2 font-bold">
          <BrickleMark /> Brickle
        </Link>

        <nav className="ml-auto flex items-center gap-1 text-sm">
          <Link
            href="/docs/installation"
            className="rounded-lg px-3 py-1.5 hover:bg-base-200"
          >
            Docs
          </Link>
          <a
            href={REPOSITORY_URL}
            className="rounded-lg px-3 py-1.5 hover:bg-base-200"
          >
            GitHub
          </a>
          <ThemeSwitch />
        </nav>
      </div>

      <Drawer
        id={MOBILE_NAVIGATION_ID}
        side="left"
        aria-label="Navigation"
        className="rounded-r-xl bg-base-100 p-4 shadow-lg"
      >
        <DrawerHandle />
        <div className="mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2 font-bold">
            <BrickleMark /> Brickle
          </span>
          <DrawerClose
            commandfor={MOBILE_NAVIGATION_ID}
            aria-label="Close navigation"
            className="flex size-9 items-center justify-center rounded-lg hover:bg-base-200"
          >
            <span aria-hidden="true">✕</span>
          </DrawerClose>
        </div>
        <Sidebar />
      </Drawer>
    </header>
  )
}

export { SiteHeader }
