import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'

type CommandPaletteEmptyProps = BrickleComponentProps<'output'>

/**
 * Shows its content, and announces it to screen readers, while a search matches nothing.
 * Place it next to the `CommandPaletteList`, not inside it.
 */
function CommandPaletteEmpty({
  className,
  children,
  ...props
}: CommandPaletteEmptyProps) {
  return (
    <output
      data-brickle="command-palette-empty"
      className={cn(
        'brickle:block brickle:not-has-[>:not([hidden])]:sr-only!',
        className
      )}
      {...props}
    >
      <div hidden className="brickle:not-[[hidden]]:contents">
        {children}
      </div>
    </output>
  )
}

export { CommandPaletteEmpty, type CommandPaletteEmptyProps }
