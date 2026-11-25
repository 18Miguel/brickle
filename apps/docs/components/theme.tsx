'use client'

import { useSyncExternalStore } from 'react'

import { THEME_STORAGE_KEY } from './theme-script'

const THEMES = ['auto', 'light', 'dark'] as const
type Theme = (typeof THEMES)[number]

function isTheme(value: string | undefined): value is Theme {
  return THEMES.some((theme) => theme === value)
}

function readTheme(): Theme {
  const theme = document.documentElement.dataset['theme']
  return isTheme(theme) ? theme : 'auto'
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributeFilter: ['data-theme']
  })
  return () => observer.disconnect()
}

function resolveScheme(theme: Theme) {
  if (theme !== 'auto') return theme
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

async function applyTheme(theme: Theme, origin: HTMLElement) {
  const update = () => {
    document.documentElement.dataset['theme'] = theme
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {}
  }

  const prefersReducedMotion = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches
  if (
    !document.startViewTransition ||
    prefersReducedMotion ||
    resolveScheme(theme) === resolveScheme(readTheme())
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

const LABELS: Record<Theme, string> = {
  auto: 'Auto',
  light: 'Light',
  dark: 'Dark'
}

const ICONS: Record<Theme, string> = {
  auto: '◐',
  light: '☀',
  dark: '☾'
}

function ThemeSwitch() {
  const theme = useSyncExternalStore(
    subscribe,
    readTheme,
    () => 'auto' as const
  )
  const nextTheme =
    THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length] ?? 'auto'

  return (
    <button
      type="button"
      onClick={(event) => void applyTheme(nextTheme, event.currentTarget)}
      aria-label={`Theme: ${LABELS[theme]}. Switch to ${LABELS[nextTheme]}`}
      title={`Theme: ${LABELS[theme]}`}
      className="flex size-9 items-center justify-center rounded-lg text-lg hover:bg-base-200"
    >
      <span aria-hidden="true">{ICONS[theme]}</span>
    </button>
  )
}

export { ThemeSwitch }
