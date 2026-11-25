'use client'

import { cn } from 'cn'
import { useEffect, useRef } from 'react'

const ROWS = 20
const COLUMNS = 14
const LAYING_MS = 520
const JITTER_MS = 140

const BRICKS = Array.from({ length: ROWS * COLUMNS }, (_, index) => {
  const row = Math.floor(index / COLUMNS)
  const column = index % COLUMNS
  const jitter = Math.abs(Math.sin(index * 127.1) * 10000) % 1
  return {
    column: column - (row % 2 ? 0.5 : 0) - 0.25,
    row,
    delay: Math.round((row * LAYING_MS) / ROWS + jitter * JITTER_MS)
  }
})

function BrickWall({ className }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function follow(event: PointerEvent) {
      const element = stage.current
      if (!element) return
      const bounds = element.getBoundingClientRect()
      element.style.setProperty('--x', `${event.clientX - bounds.left}px`)
      element.style.setProperty('--y', `${event.clientY - bounds.top}px`)
    }

    window.addEventListener('pointermove', follow, { passive: true })
    return () => window.removeEventListener('pointermove', follow)
  }, [])

  return (
    <div
      ref={stage}
      aria-hidden="true"
      className={cn(
        '@container-size overflow-hidden [--brick-gap:6px] [--brick-height:2.5rem] [--brick-width:7.5rem] [--step-x:calc(var(--brick-width)+var(--brick-gap))] [--step-y:calc(var(--brick-height)+var(--brick-gap))] lg:[--brick-gap:10px] lg:[--brick-height:4rem] lg:[--brick-width:12.5rem]',
        className
      )}
    >
      {BRICKS.map((brick, index) => (
        <div
          key={index}
          className="absolute h-(--brick-height) w-(--brick-width) animate-lay overflow-hidden rounded-lg bg-base-200 shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--base-content)_8%,transparent)] motion-reduce:animate-none lg:rounded-xl"
          style={{
            left: `calc(${brick.column} * var(--step-x))`,
            bottom: `calc(${brick.row} * var(--step-y))`,
            animationDelay: `${brick.delay}ms`
          }}
        >
          <div
            className="absolute h-[100cqh] w-[100cqw]"
            style={{
              left: `calc(${-brick.column} * var(--step-x))`,
              top: `calc(${brick.row} * var(--step-y) + var(--brick-height) - 100cqh)`
            }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_80%,oklch(0.84_0.07_88/0.7),transparent)]" />
            <div className="absolute top-(--y,45%) left-(--x,60%) aspect-square w-[46vmax] -translate-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.7_0.15_45),oklch(0.8_0.11_80)_45%,transparent_68%)] blur-[30px] transition-[left,top] duration-300 ease-out motion-reduce:animate-none motion-reduce:transition-none max-lg:animate-drift" />
          </div>
        </div>
      ))}
    </div>
  )
}

export { BrickWall }
