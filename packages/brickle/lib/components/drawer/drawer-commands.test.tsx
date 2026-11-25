import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DrawerClose, DrawerTrigger } from './drawer-commands'

describe('DrawerTrigger', () => {
  it('opens the drawer it names through Invoker Commands', () => {
    render(<DrawerTrigger commandfor="cart">Open cart</DrawerTrigger>)
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveAttribute('command', 'show-modal')
    expect(trigger).toHaveAttribute('commandfor', 'cart')
    expect(trigger).toHaveAttribute('type', 'button')
  })

  it('tells assistive technology it opens a dialog', () => {
    render(<DrawerTrigger commandfor="cart">Open cart</DrawerTrigger>)
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-controls', 'cart')
  })

  it('lends its behaviour to a child element', () => {
    render(
      <DrawerTrigger commandfor="cart" asChild>
        <button className="brick">Open cart</button>
      </DrawerTrigger>
    )
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveClass('brick')
    expect(trigger).toHaveAttribute('command', 'show-modal')
    expect(trigger).toHaveAttribute('data-brickle', 'drawer-trigger')
  })
})

describe('DrawerClose', () => {
  it('closes the drawer it names through Invoker Commands', () => {
    render(<DrawerClose commandfor="cart">Close</DrawerClose>)
    const close = screen.getByRole('button', { name: 'Close' })

    expect(close).toHaveAttribute('command', 'close')
    expect(close).toHaveAttribute('commandfor', 'cart')
    expect(close).toHaveAttribute('type', 'button')
  })

  it('does not point aria-controls at the drawer it sits in', () => {
    render(<DrawerClose commandfor="cart">Close</DrawerClose>)

    expect(screen.getByRole('button', { name: 'Close' })).not.toHaveAttribute(
      'aria-controls'
    )
  })
})
