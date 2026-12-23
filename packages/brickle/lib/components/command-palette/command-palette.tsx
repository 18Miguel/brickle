'use client'

import type { BrickleComponentProps } from '@shared/types'
import {
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useImperativeHandle
} from 'react'

import {
  blockDisabledItem,
  clickWithModifiers,
  closeDialogOnChoice,
  findPointedItem,
  isComposing,
  isFromInput,
  isTab,
  keepFocusInInput
} from './command-palette-events'
import { useCommandPaletteController } from './use-command-palette-controller'

interface CommandPaletteProps extends BrickleComponentProps<'div'> {
  /**
   * Hide the items that don't match the search. Every typed word must appear in an item's text or
   * `keywords`, ignoring case and accents. Set it to `false` when you render only matching items yourself.
   * @default true
   */
  filter?: boolean
}

/**
 * A search input with a list of items to choose from with the keyboard or the pointer.
 * It has no dialog of its own: place it in a Dialog, a Drawer or directly on a page.
 */
function CommandPalette({
  filter = true,
  ref,
  onChange,
  onClick,
  onClickCapture,
  onKeyDown,
  onMouseDown,
  onPointerMove,
  ...props
}: CommandPaletteProps) {
  const { rootRef, controllerRef } = useCommandPaletteController(filter)
  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(
    ref,
    () => rootRef.current,
    [rootRef]
  )

  const handleChange = (event: ChangeEvent<HTMLDivElement>) => {
    onChange?.(event)
    controllerRef.current?.refresh()
  }

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    onClickCapture?.(event)
    blockDisabledItem(event)
  }

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    onClick?.(event)
    closeDialogOnChoice(event)
  }

  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    onMouseDown?.(event)
    keepFocusInInput(event)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    const controller = controllerRef.current
    if (!controller || !isFromInput(event)) return
    if (event.defaultPrevented || isComposing(event)) return

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      controller.move(event.key === 'ArrowDown' ? 1 : -1)
      return
    }

    if (isTab(event)) {
      const keepsFocus = controller.moveToGroup(event.shiftKey ? -1 : 1)
      if (keepsFocus) event.preventDefault()
      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()
      const { activeItem } = controller
      if (activeItem) clickWithModifiers(activeItem, event)
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event)
    const controller = controllerRef.current
    const item = findPointedItem(event)
    if (controller && item && item !== controller.activeItem)
      controller.activate(item)
  }

  return (
    <div
      data-brickle="command-palette"
      role="presentation"
      {...props}
      ref={rootRef}
      onChange={handleChange}
      onClick={handleClick}
      onClickCapture={handleClickCapture}
      onKeyDown={handleKeyDown}
      onMouseDown={handleMouseDown}
      onPointerMove={handlePointerMove}
    />
  )
}

export { CommandPalette, type CommandPaletteProps }
