import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'
import { useId } from 'react'

const DOTS_PER_TILE_SIDE = 8
const LAYERS = [
  { duration: 2, delay: 0 },
  { duration: 2.7, delay: -1.1 },
  { duration: 3.4, delay: -2.3 },
  { duration: 4.1, delay: -0.6 }
]

const CELLS = Array.from(
  { length: DOTS_PER_TILE_SIDE * DOTS_PER_TILE_SIDE },
  (_, index) => ({
    column: index % DOTS_PER_TILE_SIDE,
    row: Math.floor(index / DOTS_PER_TILE_SIDE),
    layer: Math.floor(Math.abs(Math.sin(index * 127.1) * 10000)) % LAYERS.length
  })
)

interface DotPatternProps extends Omit<
  BrickleComponentProps<'svg'>,
  'width' | 'height' | 'x' | 'y' | 'cx' | 'cy'
> {
  /**
   * Horizontal distance between dot centres, in pixels.
   * @default 16
   */
  horizontalSpacing?: number
  /**
   * Vertical distance between dot centres, in pixels.
   * @default 16
   */
  verticalSpacing?: number
  /**
   * Shifts the whole grid horizontally, in pixels.
   * @default 0
   */
  patternOffsetX?: number
  /**
   * Shifts the whole grid vertically, in pixels.
   * @default 0
   */
  patternOffsetY?: number
  /**
   * Horizontal position of the first dot, in pixels from the left edge.
   * @default 1
   */
  dotOffsetX?: number
  /**
   * Vertical position of the first dot, in pixels from the top edge.
   * @default 1
   */
  dotOffsetY?: number
  /**
   * Radius of each dot, in pixels.
   * @default 2
   */
  dotRadius?: number
  /**
   * Draws each dot as a soft radial glow and makes the dots pulse in four staggered groups.
   * The pulse stops when the user prefers reduced motion.
   * @default false
   */
  glow?: boolean
}

/**
 * A decorative grid of dots that fills its nearest positioned ancestor and ignores the pointer.
 * The dots take their colour from `currentColor`, so set it with `color`. Hidden from assistive technology.
 */
function DotPattern({
  horizontalSpacing = 16,
  verticalSpacing = 16,
  patternOffsetX = 0,
  patternOffsetY = 0,
  dotOffsetX = 1,
  dotOffsetY = 1,
  dotRadius = 2,
  className,
  glow = false,
  ...props
}: DotPatternProps) {
  const id = useId()
  const gradientId = `${id}-gradient`
  const tileSize = glow ? DOTS_PER_TILE_SIDE : 1

  const patternOriginX = patternOffsetX + dotOffsetX - horizontalSpacing / 2
  const patternOriginY = patternOffsetY + dotOffsetY - verticalSpacing / 2

  const layers = glow ? LAYERS : [null]

  return (
    <svg
      aria-hidden="true"
      data-brickle="dot-pattern"
      className={cn(
        'brickle:pointer-events-none brickle:absolute brickle:inset-0 brickle:size-full',
        className
      )}
      {...props}
    >
      <defs>
        {glow && (
          <radialGradient id={gradientId}>
            <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        )}
        {layers.map((_, layer) => (
          <pattern
            key={layer}
            id={`${id}-${layer}`}
            x={patternOriginX}
            y={patternOriginY}
            width={horizontalSpacing * tileSize}
            height={verticalSpacing * tileSize}
            patternUnits="userSpaceOnUse"
          >
            {glow ? (
              CELLS.filter((cell) => cell.layer === layer).map((cell) => (
                <circle
                  key={`${cell.column}-${cell.row}`}
                  cx={(cell.column + 0.5) * horizontalSpacing}
                  cy={(cell.row + 0.5) * verticalSpacing}
                  r={dotRadius}
                  fill={`url(#${gradientId})`}
                />
              ))
            ) : (
              <circle
                cx={horizontalSpacing / 2}
                cy={verticalSpacing / 2}
                r={dotRadius}
                fill="currentColor"
              />
            )}
          </pattern>
        ))}
      </defs>
      {layers.map((timing, layer) => (
        <rect
          key={layer}
          width="100%"
          height="100%"
          fill={`url(#${id}-${layer})`}
          className={
            timing
              ? 'brickle:animate-pulse brickle:motion-reduce:animate-none'
              : undefined
          }
          style={
            timing
              ? {
                  animationDuration: `${timing.duration}s`,
                  animationDelay: `${timing.delay}s`
                }
              : undefined
          }
        />
      ))}
    </svg>
  )
}

export { DotPattern, type DotPatternProps }
