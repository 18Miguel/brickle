import { Button } from '@lib/components/button'
import { Slot } from '@lib/slot/slot'
import type { BrickleAsChildProps } from '@shared/types'
import type { ReactNode } from 'react'

type DrawerCommandProps = BrickleAsChildProps<'button'> & {
  /** The `id` of the Drawer this button controls. */
  commandfor: string
}

/** A button that opens the Drawer named by `commandfor`, using the native Invoker Commands API. */
function DrawerTrigger(props: DrawerCommandProps): ReactNode
function DrawerTrigger({
  commandfor,
  asChild,
  ...props
}: Omit<DrawerCommandProps, 'ref'>) {
  const Element = asChild ? Slot : Button

  return (
    <Element
      data-brickle="drawer-trigger"
      aria-controls={commandfor}
      aria-haspopup="dialog"
      type="button"
      command="show-modal"
      commandfor={commandfor}
      {...props}
    />
  )
}

/** A button that closes the Drawer named by `commandfor`, using the native Invoker Commands API. */
function DrawerClose(props: DrawerCommandProps): ReactNode
function DrawerClose({
  commandfor,
  asChild,
  ...props
}: Omit<DrawerCommandProps, 'ref'>) {
  const Element = asChild ? Slot : Button

  return (
    <Element
      data-brickle="drawer-close"
      type="button"
      command="close"
      commandfor={commandfor}
      {...props}
    />
  )
}

export { DrawerClose, DrawerTrigger }

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ButtonHTMLAttributes<T> {
    command?:
      | 'show-modal'
      | 'close'
      | 'request-close'
      | 'show-popover'
      | 'hide-popover'
      | 'toggle-popover'
      | `--${string}`
    commandfor?: string
  }
}
