import { Slot } from '@lib/slot/slot'
import { cn } from '@shared/cn'
import type { BrickleAsChildProps } from '@shared/types'
import type { ReactNode } from 'react'

type ButtonProps = BrickleAsChildProps<'button'> & {
  /**
   * The native button type. Brickle sets `"button"` so it never submits a form by accident.
   * @default "button"
   */
  type?: BrickleAsChildProps<'button'>['type']
}

function Button(props: ButtonProps): ReactNode
function Button({
  type = 'button',
  className,
  asChild,
  ...props
}: Omit<ButtonProps, 'ref'>) {
  const Element = asChild ? Slot : 'button'

  return (
    <Element
      data-brickle="button"
      aria-disabled={
        'disabled' in props ? props['disabled'] == true : undefined
      }
      type={type}
      className={cn(
        'brickle:cursor-pointer brickle:select-none brickle:aria-disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  )
}

export { Button, type ButtonProps }
