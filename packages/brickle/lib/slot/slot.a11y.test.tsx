import { getViolationIds } from '@test/axe'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Slot, Slottable } from './slot'

describe('Slot accessibility', () => {
  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <Slot aria-label="Search">
          <button type="button">🔍</button>
        </Slot>
        <Slot className="inline-flex">
          <span aria-hidden="true">🧱</span>
          <Slottable>
            <a href="/bricks">Bricks</a>
          </Slottable>
        </Slot>
      </>
    )

    await expect(container).toHaveNoViolations()
  })

  it('gives its ARIA props to the child', () => {
    render(
      <Slot aria-label="Search" aria-describedby="hint">
        <button type="button">🔍</button>
      </Slot>
    )

    expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute(
      'aria-describedby',
      'hint'
    )
  })

  it('names a Slottable link without the decoration around it', () => {
    render(
      <Slot>
        <span aria-hidden="true">🧱</span>
        <Slottable>
          <a href="/bricks">Bricks</a>
        </Slottable>
      </Slot>
    )

    expect(screen.getByRole('link', { name: 'Bricks' })).toBeInTheDocument()
  })

  it('lets axe catch interactive elements nested in the child', async () => {
    const { container } = render(
      <Slot>
        <button type="button">
          <a href="/bricks">Bricks</a>
        </button>
      </Slot>
    )

    await expect(getViolationIds(container)).resolves.toContain(
      'nested-interactive'
    )
  })
})
