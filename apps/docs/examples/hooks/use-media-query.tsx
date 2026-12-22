'use client'

import { useMediaQuery } from '@brickle/react/use-media-query'

function Demo() {
  const isWide = useMediaQuery('(min-width: 768px)')

  return (
    <p className="m-0 rounded-lg bg-white px-4 py-2 text-sm shadow-sm dark:bg-zinc-900">
      {isWide
        ? 'Plenty of wall here. Resize to shrink it.'
        : 'A narrow wall. Widen the window.'}
    </p>
  )
}

export default Demo
