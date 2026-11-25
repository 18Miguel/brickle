import { getViolationIds } from '@test/axe'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ReededGlass } from './reeded-glass'

describe('ReededGlass accessibility', () => {
  it('has no axe violations', async () => {
    const { container } = render(
      <ReededGlass>
        <span>behind the glass</span>
      </ReededGlass>
    )

    await expect(container).toHaveNoViolations()
  })

  it('has no axe violations next to the content it decorates', async () => {
    const { container } = render(
      <div style={{ position: 'relative' }}>
        <ReededGlass className="absolute inset-0">
          <div className="light" />
        </ReededGlass>
        <a href="/docs">Read the docs</a>
      </div>
    )

    await expect(container).toHaveNoViolations()
  })

  it('reports interactive content put behind the glass', async () => {
    const { container } = render(
      <ReededGlass>
        <a href="/docs">Read the docs</a>
      </ReededGlass>
    )

    await expect(getViolationIds(container)).resolves.toContain(
      'aria-hidden-focus'
    )
  })
})
