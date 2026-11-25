// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { useMediaQuery } from './use-media-query'

function Wide({ serverState }: { serverState?: boolean }) {
  return useMediaQuery('(min-width: 768px)', serverState) ? 'wide' : 'narrow'
}

describe('useMediaQuery SSR', () => {
  it('renders false without a DOM', () => {
    expect(typeof window).toBe('undefined')

    expect(renderToString(<Wide />)).toBe('narrow')
  })

  it('renders the server state when given one', () => {
    expect(renderToString(<Wide serverState />)).toBe('wide')
  })
})
