import { Drawer, DrawerClose, DrawerTrigger } from '@brickle/react/drawer'
import { cn } from 'cn'

import { BaseButton } from './button'

const DRAWER_ID = 'delete-wall'

function Demo() {
  return (
    <>
      <DrawerTrigger commandfor={DRAWER_ID} asChild>
        <BaseButton>Delete wall</BaseButton>
      </DrawerTrigger>

      <Drawer
        id={DRAWER_ID}
        role="alertdialog"
        closedby="closerequest"
        aria-labelledby="delete-wall-title"
        aria-describedby="delete-wall-description"
        className="rounded-t-xl bg-white shadow-lg dark:bg-zinc-900 dark:text-white"
      >
        <form
          method="dialog"
          aria-labelledby="delete-wall-title"
          className="mx-auto flex w-full max-w-md flex-col gap-4 p-6"
        >
          <h2 id="delete-wall-title" className="m-0 text-lg font-semibold">
            Delete this wall?
          </h2>
          <p
            id="delete-wall-description"
            className="m-0 text-sm text-zinc-600 dark:text-zinc-400"
          >
            Its 312 bricks can&apos;t be brought back.
          </p>
          <div className="flex justify-end gap-3">
            <DrawerClose commandfor={DRAWER_ID} asChild>
              <BaseButton>Cancel</BaseButton>
            </DrawerClose>
            <BaseButton
              type="submit"
              className={cn(
                'bg-red-700 enabled:hover:bg-red-800',
                'dark:bg-red-700 dark:text-white dark:enabled:hover:bg-red-800'
              )}
            >
              Delete
            </BaseButton>
          </div>
        </form>
      </Drawer>
    </>
  )
}

export default Demo
