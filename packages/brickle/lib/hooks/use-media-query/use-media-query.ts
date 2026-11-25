'use client'

import { useCallback, useSyncExternalStore } from 'react'

/**
 * Whether the document matches a CSS media query, kept up to date as it changes.
 * @param query A media query, such as `"(min-width: 768px)"`.
 * @param serverState The value used on the server and during hydration.
 * @returns `true` while the query matches.
 */
function useMediaQuery(query: string, serverState = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mediaQuery = window.matchMedia(query)
      mediaQuery.addEventListener('change', onChange)
      return () => mediaQuery.removeEventListener('change', onChange)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverState
  )
}

export { useMediaQuery }
