interface Palette {
  fill: string
  ink: string
}

interface Glyph {
  d: string
  width?: number
  rotate?: number
  badge?: boolean
  spin?: [number, number]
}

interface Cursor {
  body: string
  x: number
  y: number
}

const LIGHT: Palette = { fill: '#f5f1e6', ink: '#453a30' }
const DARK: Palette = { fill: '#2d2621', ink: '#ece5d8' }

const FRAMES = 8
const SPIN_MS = 800

const ARROWHEAD =
  'M35.06 21.99 44.53 44.4Q49 55 38.6 50.08L38.59 50.07Q30 46 21.41 50.07L21.4 50.08Q11 55 15.47 44.4L24.94 21.99Q30 10 35.06 21.99Z'
const ARROWS = 'M3 12h18 M6.5 8.5 3 12l3.5 3.5 M17.5 8.5 21 12l-3.5 3.5'
const COLUMNS =
  'M12 5v14 M3 12h6 M15 12h6 M5.5 9.5 3 12l2.5 2.5 M18.5 9.5 21 12l-2.5 2.5'
const I_BEAM = 'M9 5h6 M12 5v14 M9 19h6'

const GLYPHS = new Map<string, Glyph>(
  Object.entries({
    text: { d: I_BEAM },
    'vertical-text': { d: I_BEAM, rotate: 90 },
    crosshair: { d: 'M12 3v7 M12 14v7 M3 12h7 M14 12h7' },
    cell: { d: 'M12 5v14 M5 12h14', width: 4 },
    help: {
      d: 'M14 11a3 3 0 1 1 4.2 2.7c-.8.4-1.2 1-1.2 1.8v.8 M17 20.5v.2',
      badge: true
    },
    wait: { d: 'M12 4a8 8 0 1 1-8 8', spin: [12, 12] },
    progress: {
      d: 'M18 14a3.5 3.5 0 1 1-3.5 3.5',
      badge: true,
      spin: [18, 17.5]
    },
    'not-allowed': { d: 'M12 4a8 8 0 1 0 .01 0z M6.5 17.5l11-11' },
    'no-drop': {
      d: 'M18 13.5a4 4 0 1 0 .01 0z M15.2 20.3l5.6-5.6',
      badge: true
    },
    grab: { d: 'M8 7v10 M12 7v10 M16 7v10' },
    grabbing: { d: 'M9 10v4 M12 10v4 M15 10v4', width: 2.6 },
    move: {
      d: 'M12 3v18 M3 12h18 M9 6l3-3 3 3 M9 18l3 3 3-3 M6 9l-3 3 3 3 M18 9l3 3-3 3'
    },
    'all-scroll': {
      d: 'M12 3v4 M12 17v4 M3 12h4 M17 12h4 M9 6l3-3 3 3 M9 18l3 3 3-3 M6 9l-3 3 3 3 M18 9l3 3-3 3'
    },
    copy: { d: 'M18 14v7 M14.5 17.5h7', badge: true },
    alias: {
      d: 'M15 21c0-3.5 1.8-5.5 5.5-5.5 M18.5 13.5l2 2-2 2',
      badge: true
    },
    'context-menu': { d: 'M15 15h6 M15 18h6 M15 21h6', badge: true },
    'zoom-in': {
      d: 'M10 4a6 6 0 1 0 .01 0z M14.5 14.5 20 20 M7.5 10h5 M10 7.5v5'
    },
    'zoom-out': { d: 'M10 4a6 6 0 1 0 .01 0z M14.5 14.5 20 20 M7.5 10h5' },
    'ew-resize': { d: ARROWS },
    'e-resize': { d: ARROWS },
    'w-resize': { d: ARROWS },
    'ns-resize': { d: ARROWS, rotate: 90 },
    'n-resize': { d: ARROWS, rotate: 90 },
    's-resize': { d: ARROWS, rotate: 90 },
    'nwse-resize': { d: ARROWS, rotate: 45 },
    'nw-resize': { d: ARROWS, rotate: 45 },
    'se-resize': { d: ARROWS, rotate: 45 },
    'nesw-resize': { d: ARROWS, rotate: -45 },
    'ne-resize': { d: ARROWS, rotate: -45 },
    'sw-resize': { d: ARROWS, rotate: -45 },
    'col-resize': { d: COLUMNS },
    'row-resize': { d: COLUMNS, rotate: 90 }
  } satisfies Record<string, Glyph>)
)

const KEYWORDS = ['default', 'pointer', ...GLYPHS.keys()]
const ANIMATED = [...GLYPHS]
  .filter(([, glyph]) => glyph.spin)
  .map(([keyword]) => keyword)

function arrowhead({ fill, ink }: Palette, scale = 1) {
  return `<g transform="scale(${scale}) translate(5 3) rotate(-30) scale(.45) translate(-30 -16)"><path d="${ARROWHEAD}" fill="${fill}" stroke="${ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>`
}

function ring({ fill, ink }: Palette) {
  return `<circle cx="12" cy="12" r="8" fill="${ink}" fill-opacity=".2" stroke="${fill}" stroke-width="4"/><circle cx="12" cy="12" r="8" fill="none" stroke="${ink}" stroke-width="2"/><circle cx="12" cy="12" r="2.5" fill="${ink}"/>`
}

function draw(keyword: string, palette: Palette, frame: number): Cursor {
  if (keyword === 'default') return { body: arrowhead(palette), x: 5, y: 3 }
  if (keyword === 'pointer') return { body: ring(palette), x: 12, y: 12 }

  const glyph = GLYPHS.get(keyword)
  if (!glyph) throw new Error(`No cursor drawn for ${keyword}`)
  const width = glyph.width ?? 2
  const transform = glyph.spin
    ? `rotate(${(frame * 360) / FRAMES} ${glyph.spin[0]} ${glyph.spin[1]})`
    : `rotate(${glyph.rotate ?? 0} 12 12)`
  const stroke = (color: string, strokeWidth: number) =>
    `<path d="${glyph.d}" transform="${transform}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`
  const body = stroke(palette.fill, width + 2.2) + stroke(palette.ink, width)

  if (!glyph.badge) return { body, x: 12, y: 12 }
  return { body: arrowhead(palette, 0.6) + body, x: 3, y: 2 }
}

function cursorValue(keyword: string, palette: Palette, frame = 0) {
  const { body, x, y } = draw(keyword, palette, frame)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">${body}</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${x} ${y}, ${keyword}`
}

function cursorVariables(palette: Palette) {
  const still = KEYWORDS.map(
    (keyword) => `--cursor-${keyword}: ${cursorValue(keyword, palette)};`
  )
  const frames = ANIMATED.flatMap((keyword) =>
    Array.from(
      { length: FRAMES },
      (_, frame) =>
        `--cursor-${keyword}-${frame}: ${cursorValue(keyword, palette, frame)};`
    )
  )
  return [...still, ...frames].join('')
}

function uses(keyword: string, selectors: string[]) {
  return `${selectors.join(',')}{cursor:var(--cursor-${keyword})}`
}

function utilityClasses(keyword: string) {
  return [`.cursor-${keyword}`, `[class~="brickle:cursor-${keyword}"]`]
}

const TEXT = [
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'li',
  'td',
  'th',
  'dd',
  'dt',
  'blockquote',
  'figcaption',
  'pre',
  'code',
  'textarea',
  '[contenteditable]',
  'input:not([type="checkbox"],[type="radio"],[type="range"],[type="button"],[type="submit"],[type="reset"],[type="color"],[type="file"])'
]

const POINTER = [
  'a[href]',
  'a[href] *',
  'button',
  'button *',
  'summary',
  'select',
  'label:has(input)',
  '[role="button"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="option"]',
  'input[type="checkbox"]',
  'input[type="radio"]',
  'input[type="button"]',
  'input[type="submit"]',
  'input[type="reset"]',
  'input[type="color"]',
  'input[type="file"]'
]

const DISABLED = [':disabled', ':disabled *', '[aria-disabled="true"]']

function siteCursorStyles() {
  const keyframes = ANIMATED.map(
    (keyword) =>
      `@keyframes cursor-${keyword}{${Array.from(
        { length: FRAMES },
        (_, frame) =>
          `${((frame * 100) / FRAMES).toFixed(1)}%{cursor:var(--cursor-${keyword}-${frame})}`
      ).join('')}}`
  )
  const animations = ANIMATED.map(
    (keyword) =>
      `${[...utilityClasses(keyword), ...(keyword === 'progress' ? ['[aria-busy="true"]'] : [])].join(',')}{animation:cursor-${keyword} ${SPIN_MS}ms steps(1,end) infinite}`
  )

  return [
    `html{${cursorVariables(LIGHT)}}`,
    `html[data-theme="dark"]{${cursorVariables(DARK)}}`,
    `@media (prefers-color-scheme: dark){html[data-theme="auto"]{${cursorVariables(DARK)}}}`,
    '@media (pointer: fine){',
    uses('default', ['html']),
    uses('text', TEXT),
    uses('pointer', POINTER),
    ...KEYWORDS.map((keyword) => uses(keyword, utilityClasses(keyword))),
    `[class~="brickle:active:cursor-grabbing"]:active{cursor:var(--cursor-grabbing)}`,
    uses('progress', ['[aria-busy="true"]']),
    uses('not-allowed', DISABLED),
    ...keyframes,
    `@media (prefers-reduced-motion: no-preference){${animations.join('')}}`,
    '}'
  ].join('')
}

const STYLES = siteCursorStyles()

function SiteCursor() {
  return <style dangerouslySetInnerHTML={{ __html: STYLES }} />
}

export { SiteCursor }
