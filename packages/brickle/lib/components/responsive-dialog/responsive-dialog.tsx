import { DIALOG_CLASSES } from '@lib/components/dialog/dialog-classes'
import { DialogLazyContent } from '@lib/components/dialog/dialog-lazy-content'
import { DialogLightDismiss } from '@lib/components/dialog/dialog-light-dismiss'
import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'

interface ResponsiveDialogProps extends BrickleComponentProps<'dialog'> {
  /** Unique id that `ResponsiveDialogTrigger` and `ResponsiveDialogClose` point at through `commandfor`. */
  id: string
  /**
   * Which user actions close the dialog: `"any"` (Escape, back gesture or a click outside),
   * `"closerequest"` (Escape or back gesture only) or `"none"` (only a `ResponsiveDialogClose`).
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
 * A modal that slides in from the bottom like a Drawer below 640px, and is centred like a Dialog
 * from there up. It is one native `<dialog>` that only changes its CSS, so its content keeps its
 * state when the viewport changes.
 *
 * @styleHook open Present while the dialog is open
 * @styleHook data-lazy Present when the dialog is `lazy`
 * @styleHook data-dragging Present while a ResponsiveDialogHandle is being dragged
 */
function ResponsiveDialog({
  id,
  closedby = 'any',
  lazy = false,
  className,
  children,
  ...props
}: ResponsiveDialogProps) {
  return (
    <dialog
      id={id}
      data-brickle="responsive-dialog"
      data-lazy={lazy || undefined}
      closedby={closedby}
      className={cn(
        DIALOG_CLASSES,
        'brickle:transition-[translate,opacity,display,overlay] brickle:transition-discrete brickle:duration-300 brickle:max-sm:ease-in-out',
        'brickle:data-dragging:transition-none brickle:motion-reduce:transition-none',
        'brickle:max-sm:inset-x-0 brickle:max-sm:top-auto brickle:max-sm:bottom-0 brickle:max-sm:m-0',
        'brickle:max-sm:max-h-94/100 brickle:max-sm:w-full brickle:max-sm:max-w-none',
        'brickle:max-sm:flex-col brickle:max-sm:open:flex',
        'brickle:max-sm:translate-y-full brickle:max-sm:open:translate-y-0 brickle:max-sm:starting:open:translate-y-full',
        'brickle:sm:inset-0 brickle:sm:place-self-center',
        'brickle:sm:opacity-0 brickle:sm:open:opacity-100 brickle:sm:starting:open:opacity-0',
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

export { ResponsiveDialog, type ResponsiveDialogProps }
