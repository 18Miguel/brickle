import { Dialog, DialogClose, DialogTrigger } from '@brickle/react/dialog'

import { BaseButton } from './button'

const DIALOG_ID = 'rename-wall'

function Demo() {
  return (
    <>
      <DialogTrigger commandfor={DIALOG_ID} asChild>
        <BaseButton>Rename wall</BaseButton>
      </DialogTrigger>

      <Dialog
        id={DIALOG_ID}
        lazy
        aria-labelledby="rename-wall-title"
        className="w-80 rounded-xl bg-white shadow-lg dark:bg-zinc-900 dark:text-white"
      >
        <form method="dialog" className="flex flex-col gap-4 p-6">
          <h2 id="rename-wall-title" className="m-0 text-lg font-semibold">
            Rename wall
          </h2>
          <label className="flex flex-col gap-1 text-sm">
            Name
            <input
              name="name"
              defaultValue="Garden wall"
              className="rounded-md border border-zinc-400 bg-transparent px-3 py-2 text-base dark:border-zinc-600"
            />
          </label>
          <div className="flex justify-end gap-3">
            <DialogClose commandfor={DIALOG_ID} asChild>
              <BaseButton>Cancel</BaseButton>
            </DialogClose>
            <BaseButton type="submit">Save</BaseButton>
          </div>
        </form>
      </Dialog>
    </>
  )
}

export default Demo
