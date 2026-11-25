// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Button } from './button'

describe('Button SSR', () => {
  it('renders without a DOM', () => {
    expect(typeof window).toBe('undefined')

    const html = renderToString(
      <Button aria-busy="true" disabled>
        Save
      </Button>
    )

    expect(html).toContain('data-brickle="button"')
    expect(html).toContain('type="button"')
    expect(html).toContain('disabled')
    expect(html).toContain('aria-busy="true"')
  })

  it('renders a slotted element without an extra wrapper', () => {
    const html = renderToString(
      <Button asChild>
        <a href="/save">Save</a>
      </Button>
    )

    expect(html).toContain('<a')
    expect(html).toContain('data-brickle="button"')
    expect(html).toContain('href="/save"')
    expect(html).toContain('>Save</a>')
    expect(html).not.toContain('<button')
  })
})
