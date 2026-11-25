import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Slot, Slottable } from './slot'

describe('Slot', () => {
  describe('without Slottable', () => {
    it('renders its child', () => {
      render(
        <Slot>
          <button>Submit</button>
        </Slot>
      )

      expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument()
    })

    it('forwards props to its child', () => {
      render(
        <Slot id="submit" aria-label="Submit" className="slot">
          <button type="submit">Click me</button>
        </Slot>
      )

      const button = screen.getByRole('button', { name: 'Submit' })

      expect(button).toHaveClass('slot')
      expect(button).toHaveAttribute('id', 'submit')
      expect(button).toHaveAttribute('aria-label', 'Submit')
      expect(button).toHaveAttribute('type', 'submit')
    })

    it('preserves the original child props', () => {
      render(
        <Slot className="slot">
          <button type="submit" disabled>
            Submit
          </button>
        </Slot>
      )

      const button = screen.getByRole('button', { name: 'Submit' })

      expect(button).toHaveClass('slot')
      expect(button).toHaveAttribute('type', 'submit')
      expect(button).toBeDisabled()
    })

    it('forwards event handlers to its child', async () => {
      const user = userEvent.setup()
      const onClick = vi.fn()

      render(
        <Slot onClick={onClick}>
          <button>Submit</button>
        </Slot>
      )

      await user.click(screen.getByRole('button'))

      expect(onClick).toHaveBeenCalledOnce()
    })

    it('renders only the first child when multiple children are provided', () => {
      expect(() =>
        render(
          <Slot>
            <button>First</button>
            <button>Second</button>
          </Slot>
        )
      ).toThrow('<Slot> Multiple children provided without <Slottable>.')
    })
  })

  describe('with Slottable', () => {
    it('renders the slotted element', () => {
      render(
        <Slot className="slot">
          <Slottable>
            <button>Submit</button>
          </Slottable>
        </Slot>
      )

      expect(screen.getByRole('button', { name: 'Submit' })).toHaveClass('slot')
    })

    it('forwards props to the slotted element', () => {
      render(
        <Slot id="submit" aria-label="Submit" className="slot">
          <Slottable>
            <button>Click me</button>
          </Slottable>
        </Slot>
      )

      const button = screen.getByRole('button', { name: 'Submit' })

      expect(button).toHaveClass('slot')
      expect(button).toHaveAttribute('id', 'submit')
      expect(button).toHaveAttribute('aria-label', 'Submit')
    })

    it('preserves the slotted element original props', () => {
      render(
        <Slot className="slot">
          <Slottable>
            <button type="submit" disabled>
              Submit
            </button>
          </Slottable>
        </Slot>
      )

      const button = screen.getByRole('button', { name: 'Submit' })

      expect(button).toHaveClass('slot')
      expect(button).toHaveAttribute('type', 'submit')
      expect(button).toBeDisabled()
    })

    it('composes siblings around the slotted element', () => {
      render(
        <Slot className="slot-class">
          <span>Before</span>

          <Slottable>
            <button>Submit</button>
          </Slottable>

          <span>After</span>
        </Slot>
      )

      const button = screen.getByRole('button')

      expect(button).toHaveClass('slot-class')
      expect(button).toHaveTextContent('BeforeSubmitAfter')

      const spans = button.querySelectorAll('span')

      expect(spans).toHaveLength(2)
      expect(spans[0]).toHaveTextContent('Before')
      expect(spans[1]).toHaveTextContent('After')
    })

    it('preserves nested children of the slotted element', () => {
      render(
        <Slot className="slot-class">
          <Slottable>
            <button>
              <span>Icon</span>
              <span>Submit</span>
            </button>
          </Slottable>
        </Slot>
      )

      const button = screen.getByRole('button')

      expect(button).toHaveClass('slot-class')
      expect(button.querySelectorAll('span')).toHaveLength(2)

      const spans = button.querySelectorAll('span')

      expect(spans).toHaveLength(2)
      expect(spans[0]).toHaveTextContent('Icon')
      expect(spans[1]).toHaveTextContent('Submit')
    })

    it('forwards event handlers to the slotted element', async () => {
      const user = userEvent.setup()
      const onClick = vi.fn()

      render(
        <Slot onClick={onClick}>
          <Slottable>
            <button>Submit</button>
          </Slottable>
        </Slot>
      )

      await user.click(screen.getByRole('button'))

      expect(onClick).toHaveBeenCalledOnce()
    })

    it('renders the slotted element without additional DOM wrappers', () => {
      const { container } = render(
        <Slot>
          <Slottable>
            <button>Submit</button>
          </Slottable>
        </Slot>
      )

      expect(container.firstElementChild).toBeInstanceOf(HTMLButtonElement)
      expect(container.children).toHaveLength(1)
    })
  })

  describe('merging props', () => {
    it('joins class names, letting the child win conflicts', () => {
      render(
        <Slot className="px-4 text-red-500 brickle:cursor-pointer">
          <button type="button" className="text-blue-500">
            Submit
          </button>
        </Slot>
      )

      const button = screen.getByRole('button')

      expect(button).toHaveClass(
        'brickle:cursor-pointer',
        'px-4',
        'text-blue-500'
      )
      expect(button).not.toHaveClass('text-red-500')
    })

    it('merges styles, letting the child win conflicts', () => {
      render(
        <Slot style={{ color: 'red', padding: '4px' }}>
          <button type="button" style={{ color: 'blue' }}>
            Submit
          </button>
        </Slot>
      )

      expect(screen.getByRole('button')).toHaveStyle({
        color: 'rgb(0, 0, 255)',
        padding: '4px'
      })
    })

    it('runs both event handlers, the child first', async () => {
      const user = userEvent.setup()
      const calls: string[] = []

      render(
        <Slot onClick={() => calls.push('slot')}>
          <button type="button" onClick={() => calls.push('child')}>
            Submit
          </button>
        </Slot>
      )

      await user.click(screen.getByRole('button'))

      expect(calls).toEqual(['child', 'slot'])
    })

    it('lets the Slot see when the child prevents the default', async () => {
      const user = userEvent.setup()
      const onSlotClick = vi.fn()

      render(
        <Slot onClick={(event) => onSlotClick(event.defaultPrevented)}>
          <button type="button" onClick={(event) => event.preventDefault()}>
            Submit
          </button>
        </Slot>
      )

      await user.click(screen.getByRole('button'))

      expect(onSlotClick).toHaveBeenCalledWith(true)
    })

    it('sets both refs', () => {
      const slotRef = createRef<HTMLButtonElement>()
      const childRef = vi.fn()

      const { unmount } = render(
        <Slot ref={slotRef}>
          <button type="button" ref={childRef}>
            Submit
          </button>
        </Slot>
      )
      const button = screen.getByRole('button')

      expect(slotRef.current).toBe(button)
      expect(childRef).toHaveBeenLastCalledWith(button)

      unmount()

      expect(slotRef.current).toBeNull()
      expect(childRef).toHaveBeenLastCalledWith(null)
    })

    it('runs the cleanup a child ref returns', () => {
      const cleanup = vi.fn()

      const { unmount } = render(
        <Slot ref={createRef<HTMLButtonElement>()}>
          <button type="button" ref={() => cleanup}>
            Submit
          </button>
        </Slot>
      )
      unmount()

      expect(cleanup).toHaveBeenCalledOnce()
    })

    it('lets the Slot win any other conflicting prop', () => {
      render(
        <Slot id="slot" aria-label="From the Slot">
          <button type="button" id="child" aria-label="From the child">
            Submit
          </button>
        </Slot>
      )

      const button = screen.getByRole('button', { name: 'From the Slot' })

      expect(button).toHaveAttribute('id', 'slot')
    })

    it('merges into a Slottable child too', async () => {
      const user = userEvent.setup()
      const calls: string[] = []

      render(
        <Slot className="slot" onClick={() => calls.push('slot')}>
          <span aria-hidden="true">🧱</span>
          <Slottable>
            <button
              type="button"
              className="child"
              onClick={() => calls.push('child')}
            >
              Submit
            </button>
          </Slottable>
        </Slot>
      )
      const button = screen.getByRole('button')

      await user.click(button)

      expect(button).toHaveClass('slot', 'child')
      expect(calls).toEqual(['child', 'slot'])
    })
  })

  describe('invalid children', () => {
    it('throws when no children are provided', () => {
      expect(() => render(<Slot />)).toThrow(
        'No children were provided to <Slot> component.'
      )
    })

    it('throws when multiple children are provided without Slottable', () => {
      expect(() =>
        render(
          <Slot>
            <button>First</button>
            <button>Second</button>
          </Slot>
        )
      ).toThrow('<Slot> Multiple children provided without <Slottable>.')
    })

    it('throws when the child is not a valid React element', () => {
      expect(() => render(<Slot>Submit</Slot>)).toThrow(
        '<Slot> Expected a valid React element as its child.'
      )
    })

    it('throws when Slottable does not contain a valid React element', () => {
      expect(() =>
        render(
          <Slot>
            <Slottable>Submit</Slottable>
          </Slot>
        )
      ).toThrow('<Slottable> Expected a valid React element as its child.')
    })

    it('throws when multiple Slottable components are provided', () => {
      expect(() =>
        render(
          <Slot>
            <Slottable>
              <button>First</button>
            </Slottable>

            <Slottable>
              <button>Second</button>
            </Slottable>
          </Slot>
        )
      ).toThrow(
        'Multiple <Slottable> components detected inside <Slot> component.'
      )
    })
  })
})
