import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Dialog, type DialogProps } from './dialog'
import { DialogClose, DialogTrigger } from './dialog-commands'

function renderDialog(props: Partial<DialogProps> = {}) {
  return render(
    <>
      <DialogTrigger commandfor="cart">Open cart</DialogTrigger>
      <Dialog id="cart" aria-labelledby="cart-title" {...props}>
        <h2 id="cart-title">Your bricks</h2>
        <p>Three red bricks.</p>
        <DialogClose commandfor="cart">Done</DialogClose>
      </Dialog>
    </>
  )
}

describe('Dialog accessibility', () => {
  it('has no axe violations while closed', async () => {
    const { container } = renderDialog()

    await expect(container).toHaveNoViolations()
  })

  it('has no axe violations while open', async () => {
    const { container } = renderDialog({ open: true })

    await expect(container).toHaveNoViolations()
  })

  it('has no axe violations as an alert dialog', async () => {
    const { container } = renderDialog({
      open: true,
      role: 'alertdialog',
      closedby: 'none'
    })

    await expect(container).toHaveNoViolations()
  })

  it('keeps its content out of the accessibility tree while closed', () => {
    renderDialog()

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Done' })
    ).not.toBeInTheDocument()
  })

  it('is a dialog named by its heading while open', () => {
    renderDialog({ open: true })

    expect(
      screen.getByRole('dialog', { name: 'Your bricks' })
    ).toBeInTheDocument()
  })

  it('has a trigger that says it opens the dialog it controls', () => {
    renderDialog()
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-controls', 'cart')
    expect(document.getElementById('cart')).toBeInstanceOf(HTMLDialogElement)
  })

  it('adds no element for the light-dismiss fallback', () => {
    const { container } = renderDialog({ open: true })
    const dialog = container.querySelector('dialog')

    expect(dialog?.lastElementChild).toHaveTextContent('Done')
  })
})
