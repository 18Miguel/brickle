import {
  Drawer,
  DrawerClose,
  DrawerHandle,
  DrawerTrigger
} from '@brickle/react/drawer'
import { cn } from 'cn'
import { Fragment } from 'react'

import { BaseButton } from './button'

const SIDES = ['top', 'right', 'bottom', 'left'] as const

function Demo() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {SIDES.map((side) => (
        <Fragment key={side}>
          <DrawerTrigger commandfor={`drawer-${side}`} asChild>
            <BaseButton className="capitalize">{side}</BaseButton>
          </DrawerTrigger>

          <Drawer
            id={`drawer-${side}`}
            side={side}
            aria-labelledby={`drawer-${side}-title`}
            className={cn(
              'group/drawer-basic',
              'bg-white shadow-lg dark:bg-zinc-900 dark:text-white',
              'data-[side=right]:rounded-l-xl data-[side=top]:rounded-b-xl',
              'data-[side=bottom]:rounded-t-xl data-[side=left]:rounded-r-xl'
            )}
          >
            <DrawerHandle className="before:rounded-full" />
            <div
              className={cn(
                'flex max-w-md flex-col gap-4 px-6 py-4',
                'group-data-[side=bottom]/drawer-basic:mx-auto group-data-[side=top]/drawer-basic:mx-auto'
              )}
            >
              <h2
                id={`drawer-${side}-title`}
                className="m-0 text-lg font-semibold"
              >
                Order brick #42
              </h2>
              <p className="m-0 text-sm text-zinc-600 dark:text-zinc-400">
                Drag the handle, press Escape or click outside to close.
              </p>
              <DrawerClose commandfor={`drawer-${side}`} asChild>
                <BaseButton>Done</BaseButton>
              </DrawerClose>
            </div>
          </Drawer>
        </Fragment>
      ))}
    </div>
  )
}

export default Demo
