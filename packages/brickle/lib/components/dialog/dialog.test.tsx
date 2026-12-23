import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Dialog, type DialogProps } from './dialog'

function renderDialog(props: Partial<DialogProps> = {}) {
  const { container } = render(
    <Dialog id="cart" {...props}>
      Your bricks
    </Dialog>
  )
  const dialog = container.querySelector('dialog')
  if (!dialog) throw new Error('No dialog rendered')
  return dialog
}

describe('Dialog', () => {
  it('closes on any request by default', () => {
    expect(renderDialog()).toHaveAttribute('closedby', 'any')
  })

  it('lets the consumer className override its behavioural CSS', () => {
    const dialog = renderDialog({ className: 'p-4 place-self-end' })

    expect(dialog).toHaveClass('p-4', 'place-self-end')
    expect(dialog).not.toHaveClass('brickle:p-0', 'brickle:place-self-center')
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
