import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  ResponsiveDialogClose,
  ResponsiveDialogTrigger
} from './responsive-dialog-commands'

describe('ResponsiveDialogTrigger', () => {
  it('opens the dialog it names through Invoker Commands', () => {
    render(
      <ResponsiveDialogTrigger commandfor="cart">
        Open cart
      </ResponsiveDialogTrigger>
    )
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveAttribute('command', 'show-modal')
    expect(trigger).toHaveAttribute('commandfor', 'cart')
    expect(trigger).toHaveAttribute('type', 'button')
  })

  it('tells assistive technology it opens a dialog', () => {
    render(
      <ResponsiveDialogTrigger commandfor="cart">
        Open cart
      </ResponsiveDialogTrigger>
    )
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-controls', 'cart')
  })

  it('lends its behaviour to a child element', () => {
    render(
      <ResponsiveDialogTrigger commandfor="cart" asChild>
        <button className="brick">Open cart</button>
      </ResponsiveDialogTrigger>
    )
    const trigger = screen.getByRole('button', { name: 'Open cart' })

    expect(trigger).toHaveClass('brick')
    expect(trigger).toHaveAttribute('command', 'show-modal')
    expect(trigger).toHaveAttribute('data-brickle', 'responsive-dialog-trigger')
  })
})

describe('ResponsiveDialogClose', () => {
  it('closes the dialog it names through Invoker Commands', () => {
    render(
      <ResponsiveDialogClose commandfor="cart">Close</ResponsiveDialogClose>
    )
    const close = screen.getByRole('button', { name: 'Close' })

    expect(close).toHaveAttribute('command', 'close')
    expect(close).toHaveAttribute('commandfor', 'cart')
    expect(close).toHaveAttribute('type', 'button')
  })

  it('lends its behaviour to a child element', () => {
    render(
      <ResponsiveDialogClose commandfor="cart" asChild>
        <button className="brick">Close</button>
      </ResponsiveDialogClose>
    )
    const close = screen.getByRole('button', { name: 'Close' })

    expect(close).toHaveClass('brick')
    expect(close).toHaveAttribute('command', 'close')
    expect(close).toHaveAttribute('data-brickle', 'responsive-dialog-close')
  })

  it('does not point aria-controls at the dialog it sits in', () => {
    render(
      <ResponsiveDialogClose commandfor="cart">Close</ResponsiveDialogClose>
    )

    expect(screen.getByRole('button', { name: 'Close' })).not.toHaveAttribute(
      'aria-controls'
    )
  })
})
