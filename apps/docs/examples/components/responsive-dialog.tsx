import {
  ResponsiveDialog,
  ResponsiveDialogClose,
  ResponsiveDialogHandle,
  ResponsiveDialogTrigger
} from '@brickle/react/responsive-dialog'
import { cn } from 'cn'

import { BaseButton } from './button'

const DIALOG_ID = 'order-bricks'

function Demo() {
  return (
    <>
      <ResponsiveDialogTrigger commandfor={DIALOG_ID} asChild>
        <BaseButton>Order bricks</BaseButton>
      </ResponsiveDialogTrigger>

      <ResponsiveDialog
        id={DIALOG_ID}
        aria-labelledby="order-bricks-title"
        className={cn(
          'bg-white shadow-lg dark:bg-zinc-900 dark:text-white',
          'max-sm:rounded-t-xl sm:w-80 sm:rounded-xl'
        )}
      >
        <ResponsiveDialogHandle className="before:rounded-full" />
        <form method="dialog" className="flex flex-col gap-4 p-6 max-sm:pt-2">
          <h2 id="order-bricks-title" className="m-0 text-lg font-semibold">
            Order bricks
          </h2>
          <label className="flex flex-col gap-1 text-sm">
            Deliver to
            <input
              name="address"
              placeholder="1, Rua de Belém"
              className="rounded-md border border-zinc-400 bg-transparent px-3 py-2 text-base dark:border-zinc-600"
            />
          </label>
          <div className="flex justify-end gap-3">
            <ResponsiveDialogClose commandfor={DIALOG_ID} asChild>
              <BaseButton>Cancel</BaseButton>
            </ResponsiveDialogClose>
            <BaseButton type="submit">Order</BaseButton>
          </div>
        </form>
      </ResponsiveDialog>
    </>
  )
}

export default Demo
