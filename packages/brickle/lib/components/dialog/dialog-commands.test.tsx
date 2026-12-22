import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DialogClose, DialogTrigger } from './dialog-commands'

describe('DialogTrigger', () => {
  it('opens the dialog it names through Invoker Commands', () => {
    render(<DialogTrigger commandfor="cart">Open cart</DialogTrigger>)
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveAttribute('command', 'show-modal')
    expect(trigger).toHaveAttribute('commandfor', 'cart')
    expect(trigger).toHaveAttribute('type', 'button')
  })

  it('tells assistive technology it opens a dialog', () => {
    render(<DialogTrigger commandfor="cart">Open cart</DialogTrigger>)
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-controls', 'cart')
  })

  it('lends its behaviour to a child element', () => {
    render(
      <DialogTrigger commandfor="cart" asChild>
        <button className="brick">Open cart</button>
      </DialogTrigger>
    )
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveClass('brick')
    expect(trigger).toHaveAttribute('command', 'show-modal')
    expect(trigger).toHaveAttribute('data-brickle', 'dialog-trigger')
  })
})

describe('DialogClose', () => {
  it('closes the dialog it names through Invoker Commands', () => {
    render(<DialogClose commandfor="cart">Close</DialogClose>)
    const close = screen.getByRole('button', { name: 'Close' })

    expect(close).toHaveAttribute('command', 'close')
    expect(close).toHaveAttribute('commandfor', 'cart')
    expect(close).toHaveAttribute('type', 'button')
  })

  it('does not point aria-controls at the dialog it sits in', () => {
    render(<DialogClose commandfor="cart">Close</DialogClose>)

    expect(screen.getByRole('button', { name: 'Close' })).not.toHaveAttribute(
      'aria-controls'
    )
  })
})
