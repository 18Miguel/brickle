// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ReededGlass } from './reeded-glass'

function idsIn(html: string) {
  return [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
}

function filterReferencesIn(html: string) {
  return [...html.matchAll(/filter:url\(#([^)]+)\)/g)].map((match) => match[1])
}

describe('ReededGlass SSR', () => {
  it('renders without a DOM, hidden from assistive technology', () => {
    expect(typeof window).toBe('undefined')

    const html = renderToString(<ReededGlass>pane</ReededGlass>)

    expect(html).toMatch(/^<div[^>]*>.*<\/div>$/)
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('data-brickle="reeded-glass"')
    expect(html).toContain('pane')
  })

  it('points its filter at an id in the same markup', () => {
    const html = renderToString(<ReededGlass />)
    const references = filterReferencesIn(html)

    expect(references).toHaveLength(1)
    expect(idsIn(html)).toContain(references[0])
  })

  it('gives two panes on one page different filters', () => {
    const html = renderToString(
      <>
        <ReededGlass />
        <ReededGlass />
      </>
    )
    const ids = idsIn(html)

    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
  })

  it('renders the same markup on every render', () => {
    const html = renderToString(<ReededGlass orientation="horizontal" />)

    expect(renderToString(<ReededGlass orientation="horizontal" />)).toBe(html)
  })
})
