import {
  CommandPalette,
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
  CommandPaletteShortcut
} from '@brickle/react/command-palette'
import { Dialog, DialogClose, DialogTrigger } from '@brickle/react/dialog'
import { cn } from 'cn'

import { Icon } from '../shared/icon'
import { BaseButton } from './button'

const WALLS = [
  { name: 'Garden wall', detail: 'Red brick' },
  { name: 'Kitchen wall', detail: 'White tile' },
  { name: 'Façade', detail: 'Limestone' }
]

const GUIDES = [
  { name: 'Mix mortar', detail: '5 min' },
  { name: 'Choose a bond', detail: '8 min' },
  { name: 'Repair a crack', detail: '3 min' }
]

function Demo() {
  return (
    <>
      <DialogTrigger commandfor="palette" asChild>
        <BaseButton className="gap-3">
          Search walls
          <kbd className="font-[inherit] text-xs opacity-60">⌘K / Ctrl K</kbd>
        </BaseButton>
      </DialogTrigger>
      <CommandPaletteShortcut commandfor="palette" />

      <Dialog
        id="palette"
        lazy
        aria-label="Search walls"
        className={cn(
          'w-[min(24rem,100vw-2rem)] overflow-hidden rounded-2xl bg-white text-neutral-900 shadow-2xl ring-1 ring-black/10',
          'dark:bg-neutral-800 dark:text-neutral-100 dark:ring-white/10'
        )}
      >
        <CommandPalette className="flex h-[min(22rem,100dvh-3rem)] flex-col">
          <div className="relative p-2 pb-1">
            <Icon
              name="search"
              className="pointer-events-none absolute top-4 left-4 text-neutral-500 dark:text-neutral-400"
            />
            <CommandPaletteInput
              aria-label="Search walls, actions and guides"
              aria-describedby="palette-keys"
              placeholder="Type a command or search…"
              className={cn(
                'box-border h-8 w-full rounded-lg border border-solid border-neutral-200 bg-neutral-100 pr-3 pl-8',
                'font-[inherit] text-sm text-inherit outline-none placeholder:text-neutral-500 pointer-coarse:text-base',
                'dark:border-neutral-700 dark:bg-neutral-700/40 dark:placeholder:text-neutral-400'
              )}
            />
          </div>

          <CommandPaletteList className="min-h-0 flex-1 scroll-py-1 scrollbar-thin overflow-y-auto overscroll-contain">
            <CommandPaletteGroup
              heading={
                <span className="flex h-7 items-center px-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Walls
                </span>
              }
              className="mx-1 border-0 border-solid border-neutral-200 p-1 dark:border-neutral-700 [:not([hidden])~&]:border-t"
            >
              {WALLS.map((wall) => (
                <CommandPaletteItem
                  key={wall.name}
                  className={cn(
                    'box-border flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2',
                    'text-left font-[inherit] text-sm text-inherit no-underline',
                    'data-active:bg-neutral-100 dark:data-active:bg-neutral-700/60'
                  )}
                  asChild
                >
                  <a href={`#${encodeURIComponent(wall.name)}`}>
                    <Icon name="wall" />
                    <span className="truncate font-medium">
                      {wall.name}
                    </span>{' '}
                    <span className="ml-auto shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                      {wall.detail}
                    </span>
                  </a>
                </CommandPaletteItem>
              ))}
            </CommandPaletteGroup>

            <CommandPaletteGroup
              heading={
                <span className="flex h-7 items-center px-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Actions
                </span>
              }
              className="mx-1 border-0 border-solid border-neutral-200 p-1 dark:border-neutral-700 [:not([hidden])~&]:border-t"
            >
              <CommandPaletteItem
                command="show-modal"
                commandfor="new-wall"
                keywords={['add', 'create']}
                className={cn(
                  'box-border flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2',
                  'text-left font-[inherit] text-sm text-inherit no-underline',
                  'data-active:bg-neutral-100 dark:data-active:bg-neutral-700/60'
                )}
              >
                <Icon name="plus" />
                <span className="truncate font-medium">New wall</span>{' '}
                <span className="ml-auto shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                  Action
                </span>
              </CommandPaletteItem>
              <CommandPaletteItem
                keywords={['buy', 'delivery']}
                className={cn(
                  'box-border flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2',
                  'text-left font-[inherit] text-sm text-inherit no-underline',
                  'data-active:bg-neutral-100 dark:data-active:bg-neutral-700/60'
                )}
                asChild
              >
                <a href="#order">
                  <Icon name="truck" />
                  <span className="truncate font-medium">
                    Order bricks
                  </span>{' '}
                  <span className="ml-auto shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                    Tomorrow
                  </span>
                </a>
              </CommandPaletteItem>
            </CommandPaletteGroup>

            <CommandPaletteGroup
              heading={
                <span className="flex h-7 items-center px-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Guides
                </span>
              }
              className="mx-1 border-0 border-solid border-neutral-200 p-1 dark:border-neutral-700 [:not([hidden])~&]:border-t"
            >
              {GUIDES.map((guide) => (
                <CommandPaletteItem
                  key={guide.name}
                  className={cn(
                    'box-border flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2',
                    'text-left font-[inherit] text-sm text-inherit no-underline',
                    'data-active:bg-neutral-100 dark:data-active:bg-neutral-700/60'
                  )}
                  asChild
                >
                  <a href={`#${encodeURIComponent(guide.name)}`}>
                    <Icon name="book" />
                    <span className="truncate font-medium">
                      {guide.name}
                    </span>{' '}
                    <span className="ml-auto shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                      {guide.detail}
                    </span>
                  </a>
                </CommandPaletteItem>
              ))}
            </CommandPaletteGroup>
          </CommandPaletteList>

          <CommandPaletteEmpty className="grid flex-1 place-content-center p-4 text-sm text-neutral-500 dark:text-neutral-400">
            Nothing found
          </CommandPaletteEmpty>

          <div
            id="palette-keys"
            className={cn(
              'mx-1 flex h-8 items-center justify-between border-0 border-t border-solid border-neutral-200 px-3',
              'text-xs text-neutral-500 dark:border-neutral-700 dark:text-neutral-400 pointer-coarse:hidden'
            )}
          >
            <span>
              <kbd className="rounded border border-solid border-neutral-200 px-1 py-0.5 font-[inherit] text-[0.6875rem] leading-none dark:border-neutral-700">
                Tab
              </kbd>{' '}
              to jump between sections
            </span>
            <DialogClose commandfor="palette" tabIndex={-1} asChild>
              <button
                type="button"
                className="cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-xs text-inherit"
              >
                <kbd className="rounded border border-solid border-neutral-200 px-1 py-0.5 font-[inherit] text-[0.6875rem] leading-none dark:border-neutral-700">
                  Esc
                </kbd>{' '}
                close
              </button>
            </DialogClose>
          </div>
        </CommandPalette>
      </Dialog>

      <Dialog
        id="new-wall"
        aria-labelledby="new-wall-title"
        className={cn(
          'rounded-2xl bg-white p-6 text-neutral-900 shadow-2xl ring-1 ring-black/10',
          'dark:bg-neutral-800 dark:text-neutral-100 dark:ring-white/10'
        )}
      >
        <h2 id="new-wall-title" className="mt-0 mb-4 text-lg font-semibold">
          Lay the first brick
        </h2>
        <DialogClose commandfor="new-wall" asChild>
          <BaseButton>Done</BaseButton>
        </DialogClose>
      </Dialog>
    </>
  )
}

export default Demo
