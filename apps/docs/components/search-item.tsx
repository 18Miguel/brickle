import { CommandPaletteItem } from '@brickle/react/command-palette'
import Link from 'next/link'
import type { MouseEventHandler, ReactNode } from 'react'

interface SearchItemProps {
  title: string
  detail?: string
  icon?: ReactNode
  keywords?: string[]
}

const ITEM_CLASSES =
  'flex min-h-9 w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm data-active:bg-base-300/60 pointer-coarse:min-h-11'

function SearchItemContent({ title, detail, icon }: SearchItemProps) {
  return (
    <>
      {icon && (
        <span aria-hidden="true" className="w-4 shrink-0 text-center">
          {icon}
        </span>
      )}
      <span className="truncate">{title}</span>{' '}
      {detail && (
        <span className="ml-auto shrink-0 text-xs opacity-70">{detail}</span>
      )}
    </>
  )
}

interface SearchLinkProps extends SearchItemProps {
  href: string
}

function SearchLink({ href, keywords = [], ...content }: SearchLinkProps) {
  const Element = href.startsWith('/') ? Link : 'a'

  return (
    <CommandPaletteItem keywords={keywords} className={ITEM_CLASSES} asChild>
      <Element href={href}>
        <SearchItemContent {...content} />
      </Element>
    </CommandPaletteItem>
  )
}

interface SearchActionProps extends SearchItemProps {
  onClick: MouseEventHandler<HTMLButtonElement>
}

function SearchAction({
  keywords = [],
  onClick,
  ...content
}: SearchActionProps) {
  return (
    <CommandPaletteItem
      keywords={keywords}
      onClick={onClick}
      className={ITEM_CLASSES}
    >
      <SearchItemContent {...content} />
    </CommandPaletteItem>
  )
}

export { SearchAction, SearchLink }
