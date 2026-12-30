'use client'

import { cn } from 'cn'
import { type CSSProperties, useEffect, useRef } from 'react'

interface Layout {
  rows: number
  columns: number
  width: number
  height: number
  gap: number
  radius: number
}

const NARROW: Layout = {
  rows: 17,
  columns: 9,
  width: 120,
  height: 40,
  gap: 6,
  radius: 8
}
const WIDE: Layout = {
  rows: 13,
  columns: 14,
  width: 200,
  height: 64,
  gap: 10,
  radius: 12
}
const ROW_MS = 26
const JITTER_MS = 140

const BRICKS = Array.from(
  { length: NARROW.rows * WIDE.columns },
  (_, index) => {
    const row = Math.floor(index / WIDE.columns)
    const column = index % WIDE.columns
    const jitter = Math.abs(Math.sin(index * 127.1) * 10000) % 1
    return {
      column,
      row,
      offset: column - (row % 2 ? 0.5 : 0),
      delay: Math.round(row * ROW_MS + jitter * JITTER_MS)
    }
  }
).filter(({ column, row }) => row < WIDE.rows || column < NARROW.columns)

function brickMask({ width, height, gap, radius }: Layout) {
  const stepX = width + gap
  const stepY = height + gap
  const brick = (x: number, y: number) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}"/>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${stepX} ${stepY * 2}">${brick(-stepX / 2, gap)}${brick(stepX / 2, gap)}${brick(0, stepY + gap)}</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

function layoutVariables(name: 'narrow' | 'wide', layout: Layout) {
  const rem = (pixels: number) => `${pixels / 16}rem`
  const stepX = layout.width + layout.gap
  return {
    [`--${name}-width`]: rem(layout.width),
    [`--${name}-height`]: rem(layout.height),
    [`--${name}-radius`]: rem(layout.radius),
    [`--${name}-step-x`]: rem(stepX),
    [`--${name}-step-y`]: rem(layout.height + layout.gap),
    [`--${name}-inset`]: rem(Math.floor(stepX / 4)),
    [`--${name}-mask`]: brickMask(layout)
  }
}

const LAYOUT_VARIABLES: CSSProperties & Record<`--${string}`, string> = {
  ...layoutVariables('narrow', NARROW),
  ...layoutVariables('wide', WIDE)
}

function BrickWall({ className }: { className?: string }) {
  const wallRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wall = wallRef.current
    const glow = glowRef.current
    if (!wall || !glow) return undefined

    const follow = (event: PointerEvent) => {
      const bounds = wall.getBoundingClientRect()
      glow.style.translate = `${event.clientX - bounds.left}px ${event.clientY - bounds.top}px`
    }

    const visibility = new IntersectionObserver((entries) => {
      const isVisible = entries.at(-1)?.isIntersecting ?? true
      glow.style.animationPlayState = isVisible ? 'running' : 'paused'
    })

    visibility.observe(wall)
    window.addEventListener('pointermove', follow, { passive: true })
    return () => {
      visibility.disconnect()
      window.removeEventListener('pointermove', follow)
    }
  }, [])

  return (
    <div
      ref={wallRef}
      aria-hidden="true"
      style={LAYOUT_VARIABLES}
      className={cn(
        '@container-size overflow-hidden [--brick-height:var(--narrow-height)] [--brick-mask:var(--narrow-mask)] [--brick-radius:var(--narrow-radius)] [--brick-width:var(--narrow-width)] [--step-x:var(--narrow-step-x)] [--step-y:var(--narrow-step-y)] [--wall-inset:var(--narrow-inset)] lg:[--brick-height:var(--wide-height)] lg:[--brick-mask:var(--wide-mask)] lg:[--brick-radius:var(--wide-radius)] lg:[--brick-width:var(--wide-width)] lg:[--step-x:var(--wide-step-x)] lg:[--step-y:var(--wide-step-y)] lg:[--wall-inset:var(--wide-inset)]',
        className
      )}
    >
      {BRICKS.map((brick) => (
        <div
          key={`${brick.row}-${brick.column}`}
          className="absolute h-(--brick-height) w-(--brick-width) animate-lay rounded-(--brick-radius) bg-base-200 shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--base-content)_8%,transparent)] motion-reduce:animate-none"
          style={{
            left: `calc(${brick.offset} * var(--step-x) - var(--wall-inset))`,
            bottom: `calc(${brick.row} * var(--step-y))`,
            animationDelay: `${brick.delay}ms`
          }}
        />
      ))}
      <div className="absolute inset-0 animate-light [mask-image:var(--brick-mask)] [mask-size:var(--step-x)_calc(var(--step-y)*2)] [mask-position:calc(var(--wall-inset)*-1)_100%] motion-reduce:animate-none">
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_80%,oklch(0.84_0.07_88/0.7),transparent)]" />
        <div
          ref={glowRef}
          className="absolute -top-[23vmax] -left-[23vmax] size-[46vmax] translate-x-[60cqw] translate-y-[45cqh] rounded-full bg-[radial-gradient(circle,oklch(0.7_0.15_45),oklch(0.8_0.11_80)_45%,transparent_68%)] blur-[30px] transition-[translate] duration-300 ease-out will-change-[translate] motion-reduce:transition-none motion-safe:max-lg:animate-drift"
        />
      </div>
    </div>
  )
}

export { BrickWall }
