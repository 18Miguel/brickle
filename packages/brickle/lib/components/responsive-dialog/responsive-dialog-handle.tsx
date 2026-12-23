import {
  DrawerHandle,
  type DrawerHandleProps
} from '@lib/components/drawer/drawer-handle'
import { cn } from '@shared/cn'

type ResponsiveDialogHandleProps = DrawerHandleProps

/**
 * A grip that the user can drag down to dismiss the ResponsiveDialog while it is a bottom drawer.
 * Releasing past 30% of its height, or flicking down, closes it.
 * It is hidden from 640px up, and dragging is ignored when `closedby` is `"none"`.
 */
function ResponsiveDialogHandle({
  className,
  ...props
}: ResponsiveDialogHandleProps) {
  return (
    <DrawerHandle
      data-brickle="responsive-dialog-handle"
      className={cn('brickle:sm:[dialog_&]:hidden', className)}
      {...props}
    />
  )
}

export { ResponsiveDialogHandle, type ResponsiveDialogHandleProps }
