import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'
import { useId } from 'react'

const MAP_THICKNESS = 8

function lens(ribWidth: number, refraction: number, shift: number) {
  const bend = (ribWidth * refraction) / 2
  const reach = bend + Math.abs(shift)
  if (reach === 0) return { scale: 0, from: 128, to: 128 }
  const channel = (displacement: number) =>
    Math.round((0.5 - displacement / (2 * reach)) * 255)
  return {
    scale: -2 * reach,
    from: channel(bend - shift),
    to: channel(-bend - shift)
  }
}

function ribTile(
  ribWidth: number,
  horizontal: boolean,
  stops: string,
  under = ''
) {
  const width = horizontal ? MAP_THICKNESS : ribWidth
  const height = horizontal ? ribWidth : MAP_THICKNESS
  const direction = horizontal ? "x2='0' y2='1'" : "x2='1' y2='0'"
  const size = `width='${width}' height='${height}'`
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' ${size}>` +
    `<linearGradient id='g' x1='0' y1='0' ${direction}>${stops}</linearGradient>` +
    under.replaceAll('SIZE', size) +
    `<rect ${size} fill='url(%23g)'/></svg>`
  return {
    width,
    height,
    href: `data:image/svg+xml,${svg.replaceAll('<', '%3C').replaceAll('>', '%3E')}`
  }
}

function ribMap(
  ribWidth: number,
  horizontal: boolean,
  from: number,
  to: number
) {
  return ribTile(
    ribWidth,
    horizontal,
    `<stop offset='0' stop-color='rgb(${from},128,0)'/><stop offset='1' stop-color='rgb(${to},128,0)'/>`
  )
}

function sheenMap(ribWidth: number, horizontal: boolean) {
  const at = (pixels: number) => Math.min(pixels / ribWidth, 0.5)
  const stop = (offset: number, color: string, opacity: number) =>
    `<stop offset='${offset}' stop-color='${color}' stop-opacity='${opacity}'/>`
  return ribTile(
    ribWidth,
    horizontal,
    stop(0, 'black', 0.2) +
      stop(at(1), 'white', 0.6) +
      stop(at(2.5), 'white', 0.12) +
      stop(0.5, 'white', 0) +
      stop(1, 'black', 0.12),
    `<rect SIZE fill='white' fill-opacity='0.08'/>`
  )
}

interface ReededGlassProps extends BrickleComponentProps<'div'> {
  /**
   * The direction the ribs run in.
   * @default "vertical"
   */
  orientation?: 'vertical' | 'horizontal'
  /**
   * Width of each rib, in pixels.
   * @default 16
   */
  ribWidth?: number
  /**
   * How strongly each rib bends what is behind it. `0` is flat glass and `1` smears each rib into a single streak.
   * Above `1` each rib shows a smaller, mirrored copy of what is behind it, as real reeded glass does.
   * @default 0.7
   */
  refraction?: number
  /**
   * How far, in pixels, what is behind the glass slides across the ribs, as if the pane were seen at an angle.
   * Positive values slide it right, or down for horizontal ribs. Together with a `refraction` above `1`, copies of it trail across the glass.
   * @default 0
   */
  shift?: number
  /**
   * Whether each rib catches light: a bright line along one edge and a soft shade towards the other, over a faint haze.
   * Turn it off to draw your own.
   * @default true
   */
  sheen?: boolean
}

/**
 * A pane of reeded glass that refracts its children: each rib works as a small lens.
 * Built on an SVG filter, so it renders the same in every browser. Hidden from assistive technology and ignores the pointer.
 * @styleHook data-orientation "vertical" | "horizontal"
 */
function ReededGlass({
  orientation = 'vertical',
  ribWidth = 12,
  refraction = 10,
  shift = 0,
  sheen = true,
  className,
  style,
  children,
  ...props
}: ReededGlassProps) {
  const id = useId()
  const filterId = `${id}-reeded-glass`
  const horizontal = orientation === 'horizontal'
  const { scale, from, to } = lens(ribWidth, refraction, shift)
  const map = ribMap(ribWidth, horizontal, from, to)
  const light = sheen ? sheenMap(ribWidth, horizontal) : null
  const blur = (ribWidth * 0.04).toFixed(2)

  return (
    <div
      data-brickle="reeded-glass"
      aria-hidden="true"
      data-orientation={orientation}
      className={cn('brickle:pointer-events-none', className)}
      {...props}
      style={{ filter: `url(#${filterId})`, ...style }}
    >
      <svg
        data-brickle="reeded-glass-svg"
        aria-hidden="true"
        className="brickle:absolute brickle:size-0 brickle:overflow-hidden"
      >
        <filter
          id={filterId}
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
          primitiveUnits="userSpaceOnUse"
        >
          <feImage
            href={map.href}
            x="0"
            y="0"
            width={map.width}
            height={map.height}
            preserveAspectRatio="none"
            result="rib"
          />
          <feTile in="rib" result="map" />
          <feGaussianBlur
            in="SourceGraphic"
            stdDeviation={horizontal ? `0 ${blur}` : `${blur} 0`}
            result="soft"
          />
          <feDisplacementMap
            in="soft"
            in2="map"
            scale={scale}
            xChannelSelector={horizontal ? 'G' : 'R'}
            yChannelSelector={horizontal ? 'R' : 'G'}
            result="glass"
          />
          {light && (
            <>
              <feImage
                href={light.href}
                x="0"
                y="0"
                width={light.width}
                height={light.height}
                preserveAspectRatio="none"
                result="light"
              />
              <feTile in="light" result="sheen" />
              <feComposite in="sheen" in2="glass" operator="atop" />
            </>
          )}
        </filter>
      </svg>
      {children}
    </div>
  )
}

export { ReededGlass, type ReededGlassProps }
