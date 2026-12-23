'use client'

import { useSyncExternalStore } from 'react'

import { THEME_STORAGE_KEY } from './theme-script'

const COLOR_SCHEMES = ['auto', 'light', 'dark'] as const
type ColorScheme = (typeof COLOR_SCHEMES)[number]

function isColorScheme(value: string | undefined): value is ColorScheme {
  return COLOR_SCHEMES.some((colorScheme) => colorScheme === value)
}

function readColorScheme(): ColorScheme {
  const colorScheme = document.documentElement.dataset['theme']
  return isColorScheme(colorScheme) ? colorScheme : 'auto'
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributeFilter: ['data-theme']
  })
  return () => observer.disconnect()
}

function resolveColorScheme(colorScheme: ColorScheme) {
  if (colorScheme !== 'auto') return colorScheme
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

async function applyColorScheme(colorScheme: ColorScheme, origin: HTMLElement) {
  const update = () => {
    document.documentElement.dataset['theme'] = colorScheme
    try {
      localStorage.setItem(THEME_STORAGE_KEY, colorScheme)
    } catch {}
  }

  const prefersReducedMotion = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches
  if (
    !document.startViewTransition ||
    prefersReducedMotion ||
    resolveColorScheme(colorScheme) === resolveColorScheme(readColorScheme())
  ) {
    update()
    return
  }

  const { left, top, width, height } = origin.getBoundingClientRect()
  const x = left + width / 2
  const y = top + height / 2
  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  )

  const transition = document.startViewTransition(update)
  await transition.ready
  document.documentElement.animate(
    {
      clipPath: [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${radius}px at ${x}px ${y}px)`
      ]
    },
    {
      duration: 500,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      pseudoElement: '::view-transition-new(root)'
    }
  )
}

const COLOR_SCHEME_LABELS: Record<ColorScheme, string> = {
  auto: 'Auto',
  light: 'Light',
  dark: 'Dark'
}

const COLOR_SCHEME_ICONS: Record<ColorScheme, string> = {
  auto: '◐',
  light: '☀',
  dark: '☾'
}

function ColorSchemeSwitch() {
  const colorScheme = useSyncExternalStore(
    subscribe,
    readColorScheme,
    () => 'auto' as const
  )
  const nextColorScheme =
    COLOR_SCHEMES[
      (COLOR_SCHEMES.indexOf(colorScheme) + 1) % COLOR_SCHEMES.length
    ] ?? 'auto'

  return (
    <button
      type="button"
      onClick={(event) =>
        void applyColorScheme(nextColorScheme, event.currentTarget)
      }
      aria-label={`Color scheme: ${COLOR_SCHEME_LABELS[colorScheme]}. Switch to ${COLOR_SCHEME_LABELS[nextColorScheme]}`}
      title={`Color scheme: ${COLOR_SCHEME_LABELS[colorScheme]}`}
      className="flex size-9 items-center justify-center rounded-lg text-lg hover:bg-base-200"
    >
      <span aria-hidden="true">{COLOR_SCHEME_ICONS[colorScheme]}</span>
    </button>
  )
}

export {
  applyColorScheme,
  COLOR_SCHEME_ICONS,
  COLOR_SCHEME_LABELS,
  COLOR_SCHEMES,
  ColorSchemeSwitch
}
