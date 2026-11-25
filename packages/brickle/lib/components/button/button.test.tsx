import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Button } from './button'

describe('Button', () => {
  it('defaults to type=button', () => {
    render(<Button>Save</Button>)

    expect(screen.getByRole('button', { name: 'Save' })).toHaveProperty(
      'type',
      'button'
    )
  })

  it('forwards props to the native button', () => {
    render(
      <Button aria-busy="true" disabled>
        Save
      </Button>
    )

    const button = screen.getByRole('button', { name: 'Save' })

    expect(button).toHaveAttribute('data-brickle', 'button')
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toBeDisabled()
  })

  it('calls onClick', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()

    render(<Button onClick={onClick}>Save</Button>)

    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('forwards ref to the native button (React 19)', () => {
    const ref = { current: null as HTMLButtonElement | null }

    render(<Button ref={ref}>Save</Button>)

    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })

  it('renders a slotted element without an extra wrapper', () => {
    render(
      <Button asChild>
        <a href="/save">Save</a>
      </Button>
    )

    const link = screen.getByRole('link', { name: 'Save' })

    expect(link).toHaveAttribute('href', '/save')
    expect(link).toHaveAttribute('data-brickle', 'button')
    expect(link.tagName).toBe('A')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('forwards props to the slotted element', () => {
    render(
      <Button asChild disabled aria-label="Save changes">
        <button>Save</button>
      </Button>
    )

    const button = screen.getByRole('button', { name: 'Save changes' })

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('data-brickle', 'button')
  })

  it('calls onClick on the slotted element', async () => {
    const onClick = vi.fn()
    const user = userEvent.setup()

    render(
      <Button asChild onClick={onClick}>
        <a href="/save">Save</a>
      </Button>
    )

    await user.click(screen.getByRole('link', { name: 'Save' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('forwards ref to the slotted element', () => {
    const ref = { current: null as HTMLElement | null }

    render(
      <Button ref={ref} asChild>
        <a href="/save">Save</a>
      </Button>
    )

    expect(ref.current).toBeInstanceOf(HTMLAnchorElement)
  })
})
