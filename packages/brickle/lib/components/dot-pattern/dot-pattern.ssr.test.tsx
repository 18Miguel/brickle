// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { DotPattern } from './dot-pattern'

function idsIn(html: string) {
  return [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
}

function referencesIn(html: string) {
  return [...html.matchAll(/url\(#([^)]+)\)/g)].map((match) => match[1])
}

function count(html: string, tag: string) {
  return html.match(new RegExp(`<${tag}[\\s>]`, 'g'))?.length ?? 0
}

describe('DotPattern SSR', () => {
  it('renders without a DOM, hidden from assistive technology', () => {
    expect(typeof window).toBe('undefined')

    const html = renderToString(<DotPattern />)

    expect(html).toMatch(/^<svg[^>]*>.*<\/svg>$/)
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('data-brickle="dot-pattern"')
  })

  it.each([false, true])(
    'points every url(#…) at an id in the same markup (glow: %s)',
    (glow) => {
      const html = renderToString(<DotPattern glow={glow} />)
      const ids = idsIn(html)
      const references = referencesIn(html)

      expect(references.length).toBeGreaterThan(0)
      for (const reference of references) {
        expect(ids).toContain(reference)
      }
    }
  )

  it('gives two patterns on one page different ids', () => {
    const html = renderToString(
      <>
        <DotPattern glow />
        <DotPattern glow />
      </>
    )
    const ids = idsIn(html)

    expect(ids).toHaveLength(10)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('renders the glow as four pulsing layers of 64 dots, the same on every render', () => {
    const html = renderToString(<DotPattern glow />)

    expect(count(html, 'radialGradient')).toBe(1)
    expect(count(html, 'pattern')).toBe(4)
    expect(count(html, 'rect')).toBe(4)
    expect(count(html, 'circle')).toBe(64)
    expect(html.match(/brickle:animate-pulse/g)).toHaveLength(4)
    expect(renderToString(<DotPattern glow />)).toBe(html)
  })
})
