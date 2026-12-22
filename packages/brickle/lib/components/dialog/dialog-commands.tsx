import { Button } from '@lib/components/button'
import { Slot } from '@lib/slot/slot'
import type { BrickleAsChildProps } from '@shared/types'
import type { ReactNode } from 'react'

type DialogCommandProps = BrickleAsChildProps<'button'> & {
  /** The `id` of the Dialog this button controls. */
  commandfor: string
}

/** A button that opens the Dialog named by `commandfor`, using the native Invoker Commands API. */
function DialogTrigger(props: DialogCommandProps): ReactNode
function DialogTrigger({
  commandfor,
  asChild,
  ...props
}: Omit<DialogCommandProps, 'ref'>) {
  const Element = asChild ? Slot : Button

  return (
    <Element
      data-brickle="dialog-trigger"
      aria-controls={commandfor}
      aria-haspopup="dialog"
      type="button"
      command="show-modal"
      commandfor={commandfor}
      {...props}
    />
  )
}

/** A button that closes the Dialog named by `commandfor`, using the native Invoker Commands API. */
function DialogClose(props: DialogCommandProps): ReactNode
function DialogClose({
  commandfor,
  asChild,
  ...props
}: Omit<DialogCommandProps, 'ref'>) {
  const Element = asChild ? Slot : Button

  return (
    <Element
      data-brickle="dialog-close"
      type="button"
      command="close"
      commandfor={commandfor}
      {...props}
    />
  )
}

export { DialogClose, DialogTrigger, type DialogCommandProps }
