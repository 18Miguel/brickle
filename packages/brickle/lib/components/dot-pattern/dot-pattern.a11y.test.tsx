import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DotPattern } from './dot-pattern'

describe('DotPattern accessibility', () => {
  it('has no axe violations', async () => {
    const { container } = render(
      <div style={{ position: 'relative' }}>
        <DotPattern />
        <DotPattern glow />
      </div>
    )

    await expect(container).toHaveNoViolations()
  })

  it('is hidden from assistive technology and ignores the pointer', () => {
    const { container } = render(<DotPattern glow />)
    const svg = container.querySelector('svg')

    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveClass('brickle:pointer-events-none')
    expect(svg?.querySelector('[tabindex], a, title')).toBeNull()
  })

  it('stops pulsing when the user prefers reduced motion', () => {
    const { container } = render(<DotPattern glow />)
    const layers = container.querySelectorAll('rect')

    expect(layers.length).toBeGreaterThan(1)
    for (const layer of layers) {
      expect(layer.getAttribute('class')).toMatch(
        /brickle:motion-reduce:animate-none/
      )
    }
  })
})
