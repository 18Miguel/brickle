import { fireEvent, render } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'

import { CommandPaletteShortcut } from './index'

function setup() {
  const { container, unmount } = render(
    <>
      <CommandPaletteShortcut commandfor="palette" />
      <dialog id="palette" />
    </>
  )
  const dialog = container.querySelector('dialog')
  if (!dialog) throw new Error('No dialog rendered')
  dialog.showModal = vi.fn(() => dialog.setAttribute('open', ''))
  dialog.close = vi.fn(() => dialog.removeAttribute('open'))
  return { dialog, unmount }
}

const press = (init: KeyboardEventInit) =>
  fireEvent.keyDown(document.body, { key: 'k', ...init })

describe('Command Palette shortcut', () => {
  test.each([
    ['⌘K', { metaKey: true }],
    ['Ctrl+K', { ctrlKey: true }],
    ['Ctrl+K with Caps Lock on', { ctrlKey: true, key: 'K' }]
  ])('opens and closes the dialog with %s', (_name, init) => {
    const { dialog } = setup()

    expect(press(init)).toBe(false)
    expect(dialog.open).toBe(true)
    expect(press(init)).toBe(false)
    expect(dialog.open).toBe(false)
  })

  test.each([
    ['K alone', {}],
    ['another key', { ctrlKey: true, key: 'j' }],
    ['Ctrl+Shift+K', { ctrlKey: true, shiftKey: true }],
    ['Ctrl+Alt+K', { ctrlKey: true, altKey: true }]
  ])('leaves %s to the browser', (_name, init) => {
    const { dialog } = setup()

    expect(press(init)).toBe(true)
    expect(dialog.open).toBe(false)
  })

  test('toggles once while the keys are held', () => {
    const { dialog } = setup()
    press({ ctrlKey: true })

    expect(press({ ctrlKey: true, repeat: true })).toBe(false)
    expect(dialog.open).toBe(true)
  })

  test('gives way to a handler that already used the keys', () => {
    const { dialog } = setup()
    const useKeys = (event: Event) => event.preventDefault()
    document.body.addEventListener('keydown', useKeys, { once: true })
    press({ ctrlKey: true })

    expect(dialog.open).toBe(false)
  })

  test('leaves the keys to the browser without a dialog', () => {
    render(<CommandPaletteShortcut commandfor="missing" />)

    expect(press({ ctrlKey: true })).toBe(true)
  })

  test('stops listening once unmounted', () => {
    const { unmount } = setup()
    unmount()

    expect(press({ ctrlKey: true })).toBe(true)
  })
})
