// @vitest-environment node
import { Drawer } from '@lib/components/drawer'
import { ResponsiveDialog } from '@lib/components/responsive-dialog'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Dialog } from './dialog'

describe('Dialog SSR', () => {
  it('renders closed, so the browser hides its content before hydration', () => {
    expect(typeof window).toBe('undefined')

    const html = renderToString(<Dialog id="cart">Your bricks</Dialog>)

    expect(html).toMatch(/^<dialog[^>]*>Your bricks<\/dialog>$/)
    expect(html).not.toMatch(/<dialog[^>]*\sopen[\s>=]/)
    expect(html).toContain('id="cart"')
  })
})

describe.each([
  ['Dialog', Dialog],
  ['Drawer', Drawer],
  ['ResponsiveDialog', ResponsiveDialog]
])('Lazy %s SSR', (_name, Component) => {
  it('leaves its content out of the HTML while closed', () => {
    const html = renderToString(
      <Component id="cart" lazy>
        Your bricks
      </Component>
    )

    expect(html).toMatch(/^<dialog[^>]*><\/dialog>$/)
  })

  it('includes its content when it starts open', () => {
    const html = renderToString(
      <Component id="cart" lazy open>
        Your bricks
      </Component>
    )

    expect(html).toContain('Your bricks')
  })
})
