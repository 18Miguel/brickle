// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Drawer } from './drawer'

describe('Drawer SSR', () => {
  it('renders closed, so the browser hides its content before hydration', () => {
    expect(typeof window).toBe('undefined')

    const html = renderToString(<Drawer id="cart">Your bricks</Drawer>)

    expect(html).toMatch(/^<dialog[^>]*>Your bricks<\/dialog>$/)
    expect(html).not.toMatch(/<dialog[^>]*\sopen[\s>=]/)
    expect(html).toContain('id="cart"')
  })
})
