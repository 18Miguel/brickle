import { installFakeMatchMedia } from '@test/fake-match-media'
import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useMediaQuery } from './use-media-query'

const WIDE = '(min-width: 768px)'
const NARROW = '(max-width: 767px)'

describe('useMediaQuery', () => {
  it('returns whether the query matches now', () => {
    installFakeMatchMedia({ [WIDE]: true })

    const { result } = renderHook(() => useMediaQuery(WIDE))

    expect(result.current).toBe(true)
  })

  it('updates when the match changes', () => {
    const media = installFakeMatchMedia({ [WIDE]: false })
    const { result } = renderHook(() => useMediaQuery(WIDE))

    media.setMatches(WIDE, true)
    expect(result.current).toBe(true)

    media.setMatches(WIDE, false)
    expect(result.current).toBe(false)
  })

  it('follows a new query and stops listening to the old one', () => {
    const media = installFakeMatchMedia({ [WIDE]: true, [NARROW]: false })
    const { result, rerender } = renderHook(
      ({ query }) => useMediaQuery(query),
      { initialProps: { query: WIDE } }
    )

    rerender({ query: NARROW })

    expect(result.current).toBe(false)
    expect(media.listenerCount(WIDE)).toBe(0)
    expect(media.listenerCount(NARROW)).toBe(1)
  })

  it('stops listening on unmount', () => {
    const media = installFakeMatchMedia()
    const { unmount } = renderHook(() => useMediaQuery(WIDE))

    expect(media.listenerCount(WIDE)).toBe(1)
    unmount()
    expect(media.listenerCount(WIDE)).toBe(0)
  })
})
