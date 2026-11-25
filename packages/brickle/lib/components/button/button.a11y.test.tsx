import { getViolationIds } from '@test/axe'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Button } from './button'

describe('Button accessibility', () => {
  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <Button>Save</Button>
        <Button disabled>Saving…</Button>
        <Button aria-label="Close">×</Button>
        <Button asChild>
          <a href="/docs">Documentation</a>
        </Button>
      </>
    )

    await expect(container).toHaveNoViolations()
  })

  it('reports an icon-only button without a name', async () => {
    const { container } = render(
      <Button>
        <svg aria-hidden="true" />
      </Button>
    )

    await expect(getViolationIds(container)).resolves.toContain('button-name')
  })

  it('is named by its content', () => {
    render(<Button>Save</Button>)

    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  })

  it('is reached with Tab and pressed with Enter or Space', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)

    await user.tab()
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()

    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('leaves the tab order and announces itself as disabled when disabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>
    )
    const button = screen.getByRole('button', { name: 'Save' })

    await user.tab()
    await user.click(button)

    expect(button).not.toHaveFocus()
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('keeps the role of the element it is given with asChild', () => {
    render(
      <Button asChild>
        <a href="/docs">Documentation</a>
      </Button>
    )

    expect(
      screen.getByRole('link', { name: 'Documentation' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
