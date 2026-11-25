import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'
import { cva, type VariantProps } from 'class-variance-authority'

import { DrawerLightDismiss } from './drawer-light-dismiss'

const drawerVariants = cva(
  [
    'brickle:fixed brickle:m-0 brickle:max-w-none brickle:border-0 brickle:p-0',
    'brickle:overscroll-contain brickle:[:root:has(&:modal)]:overflow-hidden',
    'brickle:flex-col brickle:open:flex',
    'brickle:transition-[translate,display,overlay] brickle:transition-discrete brickle:duration-300 brickle:ease-in-out',
    'brickle:data-dragging:transition-none brickle:motion-reduce:transition-none',
    'brickle:backdrop:bg-transparent brickle:open:backdrop:bg-[light-dark(rgb(0_0_0/0.5),rgb(255_255_255/0.5))] brickle:starting:open:backdrop:bg-transparent',
    'brickle:backdrop:transition-[background-color,display,overlay] brickle:backdrop:transition-discrete brickle:backdrop:duration-300',
    'brickle:motion-reduce:backdrop:transition-none'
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
}

/**
 * A modal dialog that slides in from one edge of the viewport, built on the native `<dialog>`.
 * While closed it is hidden by the browser, so its content stays out of view and out of the
 * accessibility tree, even before JavaScript loads.
 *
 * @styleHook open Present while the drawer is open
 * @styleHook data-side "top" | "right" | "bottom" | "left"
 * @styleHook data-dragging Present while a DrawerHandle is being dragged
 */
function Drawer({
  id,
  side = 'bottom',
  closedby = 'any',
  className,
  children,
  ...props
}: DrawerProps) {
  return (
    <dialog
      id={id}
      data-brickle="drawer-dialog"
      data-side={side}
      closedby={closedby}
      className={cn(drawerVariants({ side: side }), className)}
      {...props}
    >
      {children}
      {closedby === 'any' && <DrawerLightDismiss dialogId={id} />}
    </dialog>
  )
}

export { Drawer, type DrawerProps }
export default Drawer
