import { Button } from '@lib/components/button'
import { Slot } from '@lib/slot/slot'
import { cn } from '@shared/cn'
import type { BrickleAsChildProps } from '@shared/types'
import type { ReactNode } from 'react'

type CommandPaletteItemProps = BrickleAsChildProps<'button'> & {
  /** Extra words that find this item, besides its text. */
  keywords?: string[]
  /**
   * Keep the surrounding `<dialog>` open after choosing this item.
   * @default false
   */
  keepOpen?: boolean
}

/**
 * One choice in the palette. Choosing it clicks the element it renders: a button, or your own
 * link or button with `asChild`. It then closes the `<dialog>` around the palette, if there is one,
 * unless the link opened somewhere else, such as a new tab. An item with `disabled` or
 * `aria-disabled` can't be chosen.
 *
 * @styleHook data-active Present while the item is the one Enter would choose
 * @styleHook data-keywords The `keywords` prop, joined with spaces
 * @styleHook data-keep-open Present when `keepOpen` is set
 */
function CommandPaletteItem(props: CommandPaletteItemProps): ReactNode
function CommandPaletteItem({
  asChild,
  keywords,
  keepOpen = false,
  className,
  ...props
}: Omit<CommandPaletteItemProps, 'ref'>) {
  const Element = asChild ? Slot : Button

  return (
    <Element
      data-brickle="command-palette-item"
      data-keywords={keywords?.join(' ')}
      data-keep-open={keepOpen || undefined}
      role="option"
      aria-selected="false"
      className={cn('brickle:[[hidden]]:hidden!', className)}
      {...props}
    />
  )
}

export { CommandPaletteItem, type CommandPaletteItemProps }
