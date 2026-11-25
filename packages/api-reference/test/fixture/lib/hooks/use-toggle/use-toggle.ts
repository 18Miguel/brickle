import { useState } from 'react'

/**
 * Tracks an on or off value.
 *
 * @param initialValue The value before the first toggle.
 * @returns `true` while on.
 */
function useToggle(initialValue = false): boolean {
  const [value] = useState(initialValue)
  return value
}

export { useToggle }
