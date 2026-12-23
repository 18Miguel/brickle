import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'
import type { ReactNode } from 'react'

interface CommandPaletteGroupProps extends BrickleComponentProps<'div'> {
  /** Names the group. Pass an element to style it. */
  heading: ReactNode
}

/**
 * A titled set of items, hidden while none of them match. Tab jumps from one group to the next.
 *
 * @styleHook hidden Present while none of the group's items match
 */
function CommandPaletteGroup({
  heading,
  className,
  children,
  ...props
}: CommandPaletteGroupProps) {
  return (
    <div
      data-brickle="command-palette-group"
      role="group"
      className={cn('brickle:[[hidden]]:hidden!', className)}
      {...props}
    >
      <div data-brickle="command-palette-group-heading" role="presentation">
        {heading}
      </div>
      {children}
    </div>
  )
}

export { CommandPaletteGroup, type CommandPaletteGroupProps }
