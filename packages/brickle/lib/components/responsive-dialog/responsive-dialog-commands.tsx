import {
  DialogClose,
  DialogTrigger,
  type DialogCommandProps
} from '@lib/components/dialog/dialog-commands'

type ResponsiveDialogCommandProps = DialogCommandProps

/** A button that opens the ResponsiveDialog named by `commandfor`, using the native Invoker Commands API. */
function ResponsiveDialogTrigger(props: ResponsiveDialogCommandProps) {
  return <DialogTrigger data-brickle="responsive-dialog-trigger" {...props} />
}

/** A button that closes the ResponsiveDialog named by `commandfor`, using the native Invoker Commands API. */
function ResponsiveDialogClose(props: ResponsiveDialogCommandProps) {
  return <DialogClose data-brickle="responsive-dialog-close" {...props} />
}

export {
  ResponsiveDialogClose,
  ResponsiveDialogTrigger,
  type ResponsiveDialogCommandProps
}
