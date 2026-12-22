import {
  DialogClose,
  DialogTrigger,
  type DialogCommandProps
} from '@lib/components/dialog/dialog-commands'

type DrawerCommandProps = DialogCommandProps

/** A button that opens the Drawer named by `commandfor`, using the native Invoker Commands API. */
function DrawerTrigger(props: DrawerCommandProps) {
  return <DialogTrigger data-brickle="drawer-trigger" {...props} />
}

/** A button that closes the Drawer named by `commandfor`, using the native Invoker Commands API. */
function DrawerClose(props: DrawerCommandProps) {
  return <DialogClose data-brickle="drawer-close" {...props} />
}

export { DrawerClose, DrawerTrigger, type DrawerCommandProps }
