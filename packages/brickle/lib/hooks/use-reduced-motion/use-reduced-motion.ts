'use client'

import { useMediaQuery } from '@lib/hooks/use-media-query'

/**
 * Whether the user asked their system to reduce motion, kept up to date as it changes.
 * @returns `true` while reduced motion is on. Always `false` on the server.
 */
function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

export { useReducedMotion }
