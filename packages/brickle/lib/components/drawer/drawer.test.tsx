import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Drawer } from './drawer'

function renderDrawer(props: Partial<Parameters<typeof Drawer>[0]> = {}) {
  const { container } = render(
    <Drawer id="cart" {...props}>
      Your bricks
    </Drawer>
  )
  const dialog = container.querySelector('dialog')
  if (!dialog) throw new Error('No dialog rendered')
  return dialog
}

describe('Drawer', () => {
  it('slides in from the bottom and closes on any request by default', () => {
    const dialog = renderDrawer()

    expect(dialog).toHaveAttribute('data-side', 'bottom')
    expect(dialog).toHaveAttribute('closedby', 'any')
  })

  it('lets the consumer className override its behavioural CSS', () => {
    const dialog = renderDrawer({ className: 'p-4 max-w-md' })

    expect(dialog).toHaveClass('p-4', 'max-w-md')
    expect(dialog).not.toHaveClass('brickle:p-0', 'brickle:max-w-none')
    expect(dialog).toHaveClass('brickle:fixed')
  })

  it('exposes the side it slides in from', () => {
    expect(renderDrawer({ side: 'left' })).toHaveAttribute('data-side', 'left')
  })

  it('exposes whether it is lazy', () => {
    expect(renderDrawer({ lazy: true })).toHaveAttribute('data-lazy')
    expect(renderDrawer()).not.toHaveAttribute('data-lazy')
  })

  it('keeps the dialog role when it cannot be dismissed', () => {
    const dialog = renderDrawer({ closedby: 'none' })

    expect(dialog).toHaveAttribute('closedby', 'none')
    expect(dialog).not.toHaveAttribute('role')
  })

  it('becomes an alert dialog only when asked', () => {
    expect(renderDrawer({ role: 'alertdialog' })).toHaveAttribute(
      'role',
      'alertdialog'
    )
  })
})
