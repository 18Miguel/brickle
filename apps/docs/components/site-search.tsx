import { join } from 'node:path'

import {
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteList,
  CommandPaletteShortcut
} from '@brickle/react/command-palette'
import {
  ResponsiveDialog,
  ResponsiveDialogClose,
  ResponsiveDialogHandle,
  ResponsiveDialogTrigger
} from '@brickle/react/responsive-dialog'
import type { ReactNode } from 'react'

import { getSearchSections } from '@/search/search-sections'

import { ColorSchemeSearchItems } from './color-scheme-search-items'
import { NAVIGATION, NPM_URL, REPOSITORY_URL } from './navigation'
import { SearchLink } from './search-item'
import { SearchPalette, WhileSearching } from './search-palette'

const SITE_SEARCH_ID = 'site-search'
const KEYS_ID = 'site-search-keys'

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="size-4 shrink-0 fill-none stroke-current stroke-[1.5]"
    >
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3.5 3.5" strokeLinecap="round" />
    </svg>
  )
}

function Key({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-base-300 px-1 py-0.5 font-sans text-[0.6875rem] leading-none">
      {children}
    </kbd>
  )
}

function SearchGroup({
  heading,
  children
}: {
  heading: string
  children: ReactNode
}) {
  return (
    <CommandPaletteGroup
      heading={
        <span className="flex h-8 items-center px-3 text-xs font-semibold tracking-wide uppercase opacity-70">
          {heading}
        </span>
      }
      className="border-base-300 p-2 [:not([hidden])~&]:border-t"
    >
      {children}
    </CommandPaletteGroup>
  )
}

function SiteSearchTrigger() {
  return (
    <ResponsiveDialogTrigger
      commandfor={SITE_SEARCH_ID}
      aria-keyshortcuts="Meta+K Control+K"
      className="flex h-9 items-center justify-center gap-2 rounded-full max-sm:w-9 max-sm:hover:bg-base-200 sm:border sm:border-base-300 sm:bg-base-200/60 sm:px-3 sm:hover:bg-base-200"
    >
      <SearchIcon />
      <span className="max-sm:sr-only sm:opacity-80">Search docs</span>
      <kbd
        aria-hidden="true"
        className="ml-4 font-sans text-xs opacity-70 max-sm:hidden"
      >
        ⌘K / Ctrl K
      </kbd>
    </ResponsiveDialogTrigger>
  )
}

function SiteSearch() {
  const sections = getSearchSections(
    NAVIGATION,
    join(process.cwd(), 'app', '(docs)')
  )

  return (
    <>
      <CommandPaletteShortcut commandfor={SITE_SEARCH_ID} />

      <ResponsiveDialog
        id={SITE_SEARCH_ID}
        lazy
        aria-label="Search docs"
        className="overflow-hidden bg-base-100 text-base-content shadow-2xl max-sm:h-94/100 max-sm:rounded-t-2xl sm:w-[min(36rem,100vw-2rem)] sm:rounded-2xl sm:border sm:border-base-300"
      >
        <ResponsiveDialogHandle className="before:rounded-full" />
        <SearchPalette className="flex min-h-0 flex-col max-sm:flex-1 sm:h-[min(30rem,100dvh-4rem)]">
          <div className="flex items-center gap-2 border-b border-base-300 px-4">
            <SearchIcon />
            <CommandPaletteInput
              aria-label="Search docs"
              aria-describedby={KEYS_ID}
              placeholder="Search docs…"
              className="h-12 min-w-0 flex-1 bg-transparent outline-none placeholder:text-base-content/70 sm:pointer-fine:text-sm"
            />
            <ResponsiveDialogClose
              commandfor={SITE_SEARCH_ID}
              aria-label="Close search"
              className="flex size-9 shrink-0 items-center justify-center rounded-lg hover:bg-base-200 sm:pointer-fine:hidden"
            >
              <span aria-hidden="true">✕</span>
            </ResponsiveDialogClose>
          </div>

          <CommandPaletteList className="min-h-0 flex-1 scroll-py-2 scrollbar-thin [scrollbar-color:var(--base-300)_transparent] overflow-y-auto overscroll-contain pointer-coarse:pb-[45svh]">
            {NAVIGATION.map((group) => (
              <SearchGroup key={group.title} heading={group.title}>
                {group.links.map((page) => (
                  <SearchLink
                    key={page.href}
                    href={page.href}
                    title={page.title}
                  />
                ))}
              </SearchGroup>
            ))}

            <SearchGroup heading="Actions">
              <ColorSchemeSearchItems />
              <SearchLink
                href={REPOSITORY_URL}
                title="Open GitHub"
                icon="↗"
                keywords={['repository', 'source', 'code']}
              />
              <SearchLink
                href={NPM_URL}
                title="Open npm"
                icon="↗"
                keywords={['package', 'install']}
              />
            </SearchGroup>

            <WhileSearching>
              <SearchGroup heading="Sections">
                {sections.map((section) => (
                  <SearchLink
                    key={section.href}
                    href={section.href}
                    title={section.title}
                    detail={section.pageTitle}
                  />
                ))}
              </SearchGroup>
            </WhileSearching>
          </CommandPaletteList>

          <CommandPaletteEmpty className="p-8 text-center text-sm opacity-80">
            Nothing found. Try another word.
          </CommandPaletteEmpty>

          <div
            id={KEYS_ID}
            className="mt-auto hidden h-10 shrink-0 items-center justify-between border-t border-base-300 px-4 text-xs sm:pointer-fine:flex"
          >
            <span>
              <Key>Tab</Key> to jump between groups
            </span>
            <ResponsiveDialogClose commandfor={SITE_SEARCH_ID} tabIndex={-1}>
              <Key>Esc</Key> to close
            </ResponsiveDialogClose>
          </div>
        </SearchPalette>
      </ResponsiveDialog>
    </>
  )
}

export { SiteSearch, SiteSearchTrigger }
