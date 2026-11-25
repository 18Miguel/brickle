'use client'

import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'
import { type PointerEvent as ReactPointerEvent, useRef } from 'react'

import type { DrawerProps } from './drawer'

type ClosebyType = NonNullable<DrawerProps['closedby']>

const DISMISS_THRESHOLD = 0.3
const FLICK_VELOCITY = 0.5
const FLICK_WINDOW = 100
const DISMISSIBLE_CLOSEDBY = [
  'any',
  'closerequest'
] as const satisfies Array<ClosebyType>

const CLOSING_SIGN = { top: -1, right: 1, bottom: 1, left: -1 } as const
type DrawerSide = keyof typeof CLOSING_SIGN

interface Drag {
  dialog: HTMLDialogElement
  horizontal: boolean
  sign: number
  start: number
  offset: number
  time: number
  velocity: number
}

function getOffset(drag: Drag, event: ReactPointerEvent) {
  const delta = (drag.horizontal ? event.clientX : event.clientY) - drag.start
  return drag.sign > 0 ? Math.max(0, delta) : Math.min(0, delta)
}

function resetDrag(drag: Drag) {
  drag.dialog.removeAttribute('data-dragging')
  drag.dialog.style.translate = ''
}

function isDrawerSide(value: string | undefined): value is DrawerSide {
  return Object.keys(CLOSING_SIGN).some((side) => side === value)
}

type DrawerHandleProps = Omit<
  BrickleComponentProps<'div'>,
  'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'
>

/**
 * A grip inside a Drawer that the user can drag towards the drawer's edge to dismiss it.
 * Releasing past 30% of the drawer's size, or flicking towards the edge, closes it.
 * It is the drawer's only drag surface, and its hit area is at least 24px, or 44px on touch screens.
 * Dragging is ignored when the Drawer's `closedby` is `"none"`.
 */
function DrawerHandle({ className, ...props }: DrawerHandleProps) {
  const dragRef = useRef<Drag | null>(null)

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const dialog = event.currentTarget.closest('dialog')
    if (!dialog || event.button !== 0) return

    const closedby =
      dialog.closedBy || dialog.getAttribute('closedby') || 'closerequest'
    if (!DISMISSIBLE_CLOSEDBY.some((value) => value === closedby)) return

    const side = isDrawerSide(dialog.dataset['side'])
      ? dialog.dataset['side']
      : 'bottom'
    const horizontal = side === 'left' || side === 'right'

    event.currentTarget.setPointerCapture(event.pointerId)
    dialog.setAttribute('data-dragging', '')
    dragRef.current = {
      dialog,
      horizontal,
      sign: CLOSING_SIGN[side],
      start: horizontal ? event.clientX : event.clientY,
      offset: 0,
      time: event.timeStamp,
      velocity: 0
    }
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const offset = getOffset(drag, event)
    const elapsed = event.timeStamp - drag.time
    if (elapsed > 0) {
      drag.velocity = (offset - drag.offset) / elapsed
      drag.offset = offset
      drag.time = event.timeStamp
    }
    drag.dialog.style.translate = drag.horizontal
      ? `${offset}px 0`
      : `0 ${offset}px`
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag) return
    dragRef.current = null

    const offset = getOffset(drag, event)
    const size = drag.horizontal
      ? drag.dialog.offsetWidth
      : drag.dialog.offsetHeight
    const isFlick =
      event.timeStamp - drag.time <= FLICK_WINDOW &&
      drag.velocity * drag.sign > FLICK_VELOCITY
    resetDrag(drag)

    if (!isFlick && Math.abs(offset) <= size * DISMISS_THRESHOLD) return
    if (typeof drag.dialog.requestClose === 'function')
      drag.dialog.requestClose()
    else drag.dialog.close()
  }

  const handlePointerCancel = () => {
    if (!dragRef.current) return
    resetDrag(dragRef.current)
    dragRef.current = null
  }

  return (
    <div
      data-brickle="drawer-handle"
      aria-hidden="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={cn(
        'brickle:flex brickle:min-h-6 brickle:shrink-0 brickle:items-center brickle:justify-center brickle:pointer-coarse:min-h-11',
        'brickle:cursor-grab brickle:touch-none brickle:select-none brickle:active:cursor-grabbing',
        'brickle:before:h-1 brickle:before:w-15 brickle:before:bg-current brickle:before:opacity-40 brickle:before:content-[""]',
        'brickle:in-data-[side=top]:order-last',
        'brickle:in-data-[side=left]:absolute brickle:in-data-[side=left]:top-1/2 brickle:in-data-[side=left]:right-0 brickle:in-data-[side=left]:-translate-y-1/2',
        'brickle:in-data-[side=right]:absolute brickle:in-data-[side=right]:top-1/2 brickle:in-data-[side=right]:left-0 brickle:in-data-[side=right]:-translate-y-1/2',
        'brickle:in-data-[side=left]:h-24 brickle:in-data-[side=left]:min-w-6 brickle:in-data-[side=left]:pointer-coarse:min-w-11',
        'brickle:in-data-[side=right]:h-24 brickle:in-data-[side=right]:min-w-6 brickle:in-data-[side=right]:pointer-coarse:min-w-11',
        'brickle:in-data-[side=left]:before:h-15 brickle:in-data-[side=left]:before:w-1',
        'brickle:in-data-[side=right]:before:h-15 brickle:in-data-[side=right]:before:w-1',
        'brickle:in-[[closedby=none]]:hidden',
        className
      )}
      {...props}
    />
  )
}

export { DrawerHandle, type DrawerHandleProps }
