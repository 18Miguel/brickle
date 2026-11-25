import { installFakeMatchMedia } from '@test/fake-match-media'
import { renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { useReducedMotion } from './use-reduced-motion'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

describe('useReducedMotion', () => {
  it('is true while the user prefers reduced motion', () => {
    const media = installFakeMatchMedia({ [REDUCED_MOTION]: true })
    const { result } = renderHook(() => useReducedMotion())

    expect(result.current).toBe(true)

    media.setMatches(REDUCED_MOTION, false)
    expect(result.current).toBe(false)
  })

  it('is false when rendered on the server', () => {
    installFakeMatchMedia({ [REDUCED_MOTION]: true })

    function Motion() {
      return useReducedMotion() ? 'reduced' : 'full'
    }

    expect(renderToString(<Motion />)).toBe('full')
  })
})
