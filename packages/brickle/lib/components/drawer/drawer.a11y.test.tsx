import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { Drawer, type DrawerProps } from './drawer'
import { DrawerClose, DrawerTrigger } from './drawer-commands'
import { DrawerHandle } from './drawer-handle'

function renderDrawer(props: Partial<DrawerProps> = {}) {
  return render(
    <>
      <DrawerTrigger commandfor="cart">Open cart</DrawerTrigger>
      <Drawer id="cart" aria-labelledby="cart-title" {...props}>
        <DrawerHandle />
        <h2 id="cart-title">Your bricks</h2>
        <p>Three red bricks.</p>
        <DrawerClose commandfor="cart">Done</DrawerClose>
      </Drawer>
    </>
  )
}

describe('Drawer accessibility', () => {
  it('has no axe violations while closed', async () => {
    const { container } = renderDrawer()

    await expect(container).toHaveNoViolations()
  })

  it('has no axe violations while open', async () => {
    const { container } = renderDrawer({ open: true })

    await expect(container).toHaveNoViolations()
  })

  it('has no axe violations as an alert dialog', async () => {
    const { container } = renderDrawer({
      open: true,
      role: 'alertdialog',
      closedby: 'none'
    })

    await expect(container).toHaveNoViolations()
  })

  it('keeps its content out of the accessibility tree while closed', () => {
    renderDrawer()

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Done' })
    ).not.toBeInTheDocument()
  })

  it('is a dialog named by its heading while open', () => {
    renderDrawer({ open: true })

    expect(
      screen.getByRole('dialog', { name: 'Your bricks' })
    ).toBeInTheDocument()
  })

  it('has a trigger that says it opens the dialog it controls', () => {
    renderDrawer()
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-controls', 'cart')
    expect(document.getElementById('cart')).toBeInstanceOf(HTMLDialogElement)
  })

  it('keeps the handle out of the accessibility tree and the tab order', async () => {
    const user = userEvent.setup()
    const { container } = renderDrawer({ open: true })
    const handle = container.querySelector('[data-brickle="drawer-handle"]')

    expect(handle).toHaveAttribute('aria-hidden', 'true')
    expect(handle).not.toHaveAttribute('tabindex')

    await user.tab()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus()
  })

  it('adds no element for the light-dismiss fallback', () => {
    const { container } = renderDrawer({ open: true })
    const dialog = container.querySelector('dialog')

    expect(dialog?.lastElementChild).toHaveTextContent('Done')
  })
})
