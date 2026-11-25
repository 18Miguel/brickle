// @vitest-environment node

import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Slot, Slottable } from './slot'

describe('Slot SSR', () => {
  describe('without Slottable', () => {
    it('renders its child', () => {
      expect(typeof window).toBe('undefined')

      const html = renderToString(
        <Slot>
          <button>Submit</button>
        </Slot>
      )

      expect(html).toBe('<button>Submit</button>')
    })

    it('forwards props to its child', () => {
      const html = renderToString(
        <Slot className="slot" id="submit" aria-label="Submit">
          <button>Submit</button>
        </Slot>
      )

      expect(html).toContain('class="slot"')
      expect(html).toContain('id="submit"')
      expect(html).toContain('aria-label="Submit"')
      expect(html).toContain('>Submit</button>')
    })

    it('joins the Slot and child class names', () => {
      const html = renderToString(
        <Slot className="slot">
          <button className="child">Submit</button>
        </Slot>
      )

      expect(html).toBe('<button class="slot child">Submit</button>')
    })

    it('preserves the original child props', () => {
      const html = renderToString(
        <Slot className="slot">
          <button type="submit" disabled>
            Submit
          </button>
        </Slot>
      )

      expect(html).toContain('type="submit"')
      expect(html).toContain('disabled=""')
      expect(html).toContain('class="slot"')
    })
  })

  describe('with Slottable', () => {
    it('renders the slotted element', () => {
      const html = renderToString(
        <Slot className="slot">
          <Slottable>
            <button>Submit</button>
          </Slottable>
        </Slot>
      )

      expect(html).toBe('<button class="slot">Submit</button>')
    })

    it('forwards props to the slotted element', () => {
      const html = renderToString(
        <Slot className="slot" id="submit" aria-label="Submit">
          <Slottable>
            <button>Submit</button>
          </Slottable>
        </Slot>
      )

      expect(html).toContain('class="slot"')
      expect(html).toContain('id="submit"')
      expect(html).toContain('aria-label="Submit"')
    })

    it('preserves the slotted element original props', () => {
      const html = renderToString(
        <Slot className="slot">
          <Slottable>
            <button type="submit" disabled>
              Submit
            </button>
          </Slottable>
        </Slot>
      )

      expect(html).toContain('type="submit"')
      expect(html).toContain('disabled=""')
      expect(html).toContain('class="slot"')
    })

    it('composes siblings around the slotted element', () => {
      const html = renderToString(
        <Slot className="slot">
          <span>Before</span>

          <Slottable>
            <button>Submit</button>
          </Slottable>

          <span>After</span>
        </Slot>
      )

      expect(html).toBe(
        '<button class="slot"><span>Before</span>Submit<span>After</span></button>'
      )
    })

    it('preserves nested children of the slotted element', () => {
      const html = renderToString(
        <Slot className="slot">
          <Slottable>
            <button>
              <span>Icon</span>
              <span>Submit</span>
            </button>
          </Slottable>
        </Slot>
      )

      expect(html).toBe(
        '<button class="slot"><span>Icon</span><span>Submit</span></button>'
      )
    })
  })

  describe('invalid children', () => {
    it('throws when no children are provided', () => {
      expect(() => renderToString(<Slot />)).toThrow(
        'No children were provided to <Slot> component.'
      )
    })

    it('throws when multiple children are provided without Slottable', () => {
      expect(() =>
        renderToString(
          <Slot>
            <button>First</button>
            <button>Second</button>
          </Slot>
        )
      ).toThrow('<Slot> Multiple children provided without <Slottable>.')
    })

    it('throws when the child is not a valid React element', () => {
      expect(() => renderToString(<Slot>Submit</Slot>)).toThrow(
        '<Slot> Expected a valid React element as its child.'
      )
    })

    it('throws when Slottable does not contain a valid React element', () => {
      expect(() =>
        renderToString(
          <Slot>
            <Slottable>Submit</Slottable>
          </Slot>
        )
      ).toThrow('<Slottable> Expected a valid React element as its child.')
    })

    it('throws when multiple Slottable components are provided', () => {
      expect(() =>
        renderToString(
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
