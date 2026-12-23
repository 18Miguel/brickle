import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'

import { DIALOG_CLASSES } from './dialog-classes'
import { DialogLazyContent } from './dialog-lazy-content'
import { DialogLightDismiss } from './dialog-light-dismiss'

interface DialogProps extends BrickleComponentProps<'dialog'> {
  /** Unique id that `DialogTrigger` and `DialogClose` point at through `commandfor`. */
  id: string
  /**
   * Which user actions close the dialog: `"any"` (Escape, back gesture or a click outside),
   * `"closerequest"` (Escape or back gesture only) or `"none"` (only a `DialogClose`).
   * In browsers without native `closedby`, such as Safari, a click outside still closes an `"any"` dialog.
   * `"none"` keeps the `dialog` role; pass `role="alertdialog"` when the dialog is an urgent confirmation.
   * @default "any"
   */
  closedby?: BrickleComponentProps<'dialog'>['closedby']
  /**
   * Mount the content when the dialog opens and remove it once it has closed.
   * The content then needs JavaScript to appear, and starts fresh on every opening.
   * @default false
   */
  lazy?: boolean
}

/**
 * A modal dialog centred in the viewport, built on the native `<dialog>`.
 * While closed it is hidden by the browser, so its content stays out of view and out of the
 * accessibility tree, even before JavaScript loads.
 *
 * @styleHook open Present while the dialog is open
 * @styleHook data-lazy Present when the dialog is `lazy`
 */
function Dialog({
  id,
  closedby = 'any',
  lazy = false,
  className,
  children,
  ...props
}: DialogProps) {
  return (
    <dialog
      id={id}
      data-brickle="dialog"
      data-lazy={lazy || undefined}
      closedby={closedby}
      className={cn(
        DIALOG_CLASSES,
        'brickle:inset-0 brickle:place-self-center',
        'brickle:opacity-0 brickle:open:opacity-100 brickle:starting:open:opacity-0',
        'brickle:transition-[opacity,display,overlay] brickle:transition-discrete brickle:duration-300 brickle:motion-reduce:transition-none',
        className
      )}
      {...props}
    >
      {lazy ? (
        <DialogLazyContent dialogId={id} defaultMounted={props.open}>
          {children}
        </DialogLazyContent>
      ) : (
        children
      )}
      {closedby === 'any' && <DialogLightDismiss dialogId={id} />}
    </dialog>
  )
}

export { Dialog, type DialogProps }
