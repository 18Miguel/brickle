// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ResponsiveDialog } from './index'

describe('ResponsiveDialog SSR', () => {
  it('renders closed, so the browser hides its content before hydration', () => {
    expect(typeof window).toBe('undefined')

    const html = renderToString(
      <ResponsiveDialog id="cart">Your bricks</ResponsiveDialog>
    )

    expect(html).toMatch(/^<dialog[^>]*>Your bricks<\/dialog>$/)
    expect(html).not.toMatch(/<dialog[^>]*\sopen[\s>=]/)
    expect(html).toContain('id="cart"')
  })
})
