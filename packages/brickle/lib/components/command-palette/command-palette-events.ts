import type {
  KeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent
} from 'react'

import { isEnabled, selectPart } from './command-palette-selectors'

const COMPOSING_KEY_CODE = 229
const SAME_TAB_TARGET = /^(_self|_parent|_top)?$/i

type ClickModifiers = Pick<ReactMouseEvent, 'ctrlKey' | 'metaKey' | 'shiftKey'>

function findPart(target: EventTarget, name: 'input' | 'item' | 'list') {
  if (!(target instanceof Element)) return null
  return target.closest<HTMLElement>(selectPart(name))
}

function isFromInput(event: KeyboardEvent) {
  return findPart(event.target, 'input') !== null
}

function isComposing({ nativeEvent }: KeyboardEvent) {
  return nativeEvent.isComposing || nativeEvent.keyCode === COMPOSING_KEY_CODE
}

function isTab(event: KeyboardEvent) {
  const hasModifier = event.altKey || event.ctrlKey || event.metaKey
  return event.key === 'Tab' && !hasModifier
}

function clickWithModifiers(element: HTMLElement, modifiers: ClickModifiers) {
  const { ctrlKey, metaKey, shiftKey } = modifiers
  element.dispatchEvent(
    new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      composed: true,
      ctrlKey,
      metaKey,
      shiftKey
    })
  )
}

function opensElsewhere(item: HTMLElement, modifiers: ClickModifiers) {
  if (!(item instanceof HTMLAnchorElement)) return false
  const { ctrlKey, metaKey, shiftKey } = modifiers
  return ctrlKey || metaKey || shiftKey || !SAME_TAB_TARGET.test(item.target)
}

function blockDisabledItem(event: ReactMouseEvent) {
  const item = findPart(event.target, 'item')
  if (!item || isEnabled(item)) return
  event.preventDefault()
  event.stopPropagation()
}

function closeDialogOnChoice(event: ReactMouseEvent) {
  const item = findPart(event.target, 'item')
  if (!item || 'keepOpen' in item.dataset || opensElsewhere(item, event)) return
  item.closest('dialog')?.close()
}

function keepFocusInInput(event: ReactMouseEvent) {
  if (event.button === 0 && findPart(event.target, 'list'))
    event.preventDefault()
}

function findPointedItem(event: PointerEvent) {
  const hasNotMoved = event.movementX === 0 && event.movementY === 0
  if (hasNotMoved || event.pointerType === 'touch') return null
  return findPart(event.target, 'item')
}

export {
  blockDisabledItem,
  clickWithModifiers,
  closeDialogOnChoice,
  findPointedItem,
  isComposing,
  isFromInput,
  isTab,
  keepFocusInInput
}
