import { DIALOG_CLASSES } from '@lib/components/dialog/dialog-classes'
import { DialogLazyContent } from '@lib/components/dialog/dialog-lazy-content'
import { DialogLightDismiss } from '@lib/components/dialog/dialog-light-dismiss'
import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'
import { cva, type VariantProps } from 'class-variance-authority'

const drawerVariants = cva(
  [
    ...DIALOG_CLASSES,
    'brickle:m-0 brickle:max-w-none',
    'brickle:flex-col brickle:open:flex',
    'brickle:transition-[translate,display,overlay] brickle:transition-discrete brickle:duration-300 brickle:ease-in-out',
    'brickle:data-dragging:transition-none brickle:motion-reduce:transition-none'
  ],
  {
    variants: {
      side: {
        top: [
          'brickle:inset-x-0 brickle:top-0 brickle:bottom-auto brickle:max-h-94/100 brickle:w-full',
          'brickle:-translate-y-full brickle:open:translate-y-0 brickle:starting:open:-translate-y-full'
        ],
        right: [
          'brickle:inset-y-0 brickle:right-0 brickle:left-auto brickle:h-full brickle:max-h-none brickle:w-3/4 brickle:sm:max-w-sm',
          'brickle:translate-x-full brickle:open:translate-x-0 brickle:starting:open:translate-x-full'
        ],
        bottom: [
          'brickle:inset-x-0 brickle:top-auto brickle:bottom-0 brickle:max-h-94/100 brickle:w-full',
          'brickle:translate-y-full brickle:open:translate-y-0 brickle:starting:open:translate-y-full'
        ],
        left: [
          'brickle:inset-y-0 brickle:right-auto brickle:left-0 brickle:h-full brickle:max-h-none brickle:w-3/4 brickle:sm:max-w-sm',
          'brickle:-translate-x-full brickle:open:translate-x-0 brickle:starting:open:-translate-x-full'
        ]
      }
    },
    defaultVariants: {
      side: 'bottom'
    }
  }
)

interface DrawerProps
  extends BrickleComponentProps<'dialog'>, VariantProps<typeof drawerVariants> {
  /** Unique id that `DrawerTrigger` and `DrawerClose` point at through `commandfor`. */
  id: string
  /** The edge of the viewport the drawer slides in from. */
  side?: NonNullable<VariantProps<typeof drawerVariants>['side']>
  /**
   * Which user actions close the drawer: `"any"` (Escape, back gesture or a click outside),
   * `"closerequest"` (Escape or back gesture only) or `"none"` (only a `DrawerClose`).
   * In browsers without native `closedby`, such as Safari, a click outside still closes an `"any"` drawer.
   * `"none"` keeps the `dialog` role; pass `role="alertdialog"` when the drawer is an urgent confirmation.
   * @default "any"
   */
  closedby?: BrickleComponentProps<'dialog'>['closedby']
  /**
   * Mount the content when the drawer opens and remove it once it has closed.
   * The content then needs JavaScript to appear, and starts fresh on every opening.
   * @default false
   */
  lazy?: boolean
}

/**
 * A modal dialog that slides in from one edge of the viewport, built on the native `<dialog>`.
 * While closed it is hidden by the browser, so its content stays out of view and out of the
 * accessibility tree, even before JavaScript loads.
 *
 * @styleHook open Present while the drawer is open
 * @styleHook data-side "top" | "right" | "bottom" | "left"
 * @styleHook data-lazy Present when the drawer is `lazy`
 * @styleHook data-dragging Present while a DrawerHandle is being dragged
 */
function Drawer({
  id,
  side = 'bottom',
  closedby = 'any',
  lazy = false,
  className,
  children,
  ...props
}: DrawerProps) {
  return (
    <dialog
      id={id}
      data-brickle="drawer-dialog"
      data-side={side}
      data-lazy={lazy || undefined}
      closedby={closedby}
      className={cn(drawerVariants({ side: side }), className)}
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

export { Drawer, type DrawerProps }
export default Drawer
