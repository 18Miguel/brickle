import {
  CommandPalette,
  CommandPaletteInput,
  CommandPaletteShortcut
} from '@lib/components/command-palette'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  ResponsiveDialog,
  ResponsiveDialogHandle,
  type ResponsiveDialogProps
} from './index'

function renderDialog(props: Partial<ResponsiveDialogProps> = {}) {
  const { container } = render(
    <ResponsiveDialog id="cart" {...props}>
      <ResponsiveDialogHandle data-testid="handle" />
      Your bricks
    </ResponsiveDialog>
  )
  const dialog = container.querySelector('dialog')
  if (!dialog) throw new Error('No dialog rendered')
  return dialog
}

describe('ResponsiveDialog', () => {
  it('closes on any request by default', () => {
    expect(renderDialog()).toHaveAttribute('closedby', 'any')
  })

  it('lets the consumer className override its behavioural CSS', () => {
    const dialog = renderDialog({
      className: 'p-4 max-sm:max-w-md sm:place-self-end'
    })

    expect(dialog).toHaveClass('p-4', 'max-sm:max-w-md', 'sm:place-self-end')
    expect(dialog).not.toHaveClass(
      'brickle:p-0',
      'brickle:max-sm:max-w-none',
      'brickle:sm:place-self-center'
    )
    expect(dialog).toHaveClass('brickle:fixed')
  })

  it('exposes whether it is lazy', () => {
    expect(renderDialog({ lazy: true })).toHaveAttribute('data-lazy')
    expect(renderDialog()).not.toHaveAttribute('data-lazy')
  })

  it('keeps the dialog role when it cannot be dismissed', () => {
    const dialog = renderDialog({ closedby: 'none' })

    expect(dialog).toHaveAttribute('closedby', 'none')
    expect(dialog).not.toHaveAttribute('role')
  })

  it('becomes an alert dialog only when asked', () => {
    expect(renderDialog({ role: 'alertdialog' })).toHaveAttribute(
      'role',
      'alertdialog'
    )
  })
})

describe('ResponsiveDialogHandle', () => {
  function dragDown(props: Partial<ResponsiveDialogProps> = {}) {
    const dialog = renderDialog(props)
    const handle = screen.getByTestId('handle')
    const requestClose = vi.fn()
    dialog.requestClose = requestClose
    handle.setPointerCapture = vi.fn()
    Object.defineProperty(dialog, 'offsetHeight', { value: 400 })

    fireEvent.pointerDown(handle, { button: 0, pointerId: 1, clientY: 0 })
    fireEvent.pointerMove(handle, { pointerId: 1, clientY: 200 })
    fireEvent.pointerUp(handle, { pointerId: 1, clientY: 200 })
    return requestClose
  }

  it('dismisses the dialog when dragged down', () => {
    expect(dragDown()).toHaveBeenCalledTimes(1)
  })

  it('ignores the drag when only a close button may dismiss it', () => {
    expect(dragDown({ closedby: 'none' })).not.toHaveBeenCalled()
  })
})

describe('Command Palette in a ResponsiveDialog', () => {
  it('opens and closes with the Command Palette shortcut', () => {
    const { container } = render(
      <>
        <CommandPaletteShortcut commandfor="search" />
        <ResponsiveDialog id="search" aria-label="Search">
          <CommandPalette>
            <CommandPaletteInput aria-label="Search the walls" />
          </CommandPalette>
        </ResponsiveDialog>
      </>
    )
    const dialog = container.querySelector('dialog')
    if (!dialog) throw new Error('No dialog rendered')
    dialog.showModal = () => dialog.setAttribute('open', '')
    dialog.close = () => dialog.removeAttribute('open')

    fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
    expect(screen.getByRole('dialog', { name: 'Search' })).toBeInTheDocument()

    fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
