import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'

type CommandPaletteListProps = BrickleComponentProps<'div'>

/**
 * Holds the palette's items and groups, and scrolls to keep the active item in view.
 * It is hidden while nothing matches. It takes its accessible name from the input.
 */
function CommandPaletteList({ className, ...props }: CommandPaletteListProps) {
  return (
    <div
      data-brickle="command-palette-list"
      role="listbox"
      tabIndex={-1}
      className={cn('brickle:[[hidden]]:hidden!', className)}
      {...props}
    />
  )
}

export { CommandPaletteList, type CommandPaletteListProps }
