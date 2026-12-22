'use client'

import { useReducedMotion } from '@brickle/react/use-reduced-motion'

function Demo() {
  const reducedMotion = useReducedMotion()

  return (
    <div className="flex flex-col items-center gap-3 text-sm">
      <span
        aria-hidden="true"
        className={reducedMotion ? 'text-4xl' : 'animate-bounce text-4xl'}
      >
        🧱
      </span>
      <p className="m-0">
        {reducedMotion
          ? 'Reduced motion is on, so the brick sits still.'
          : 'Motion is on, so the brick bounces.'}
      </p>
    </div>
  )
}

export default Demo
