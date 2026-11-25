import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ReededGlass } from './reeded-glass'

function glass() {
  return document.querySelector<HTMLElement>('[data-brickle="reeded-glass"]')!
}

function displacement() {
  return document.querySelector('feDisplacementMap')!
}

describe('ReededGlass', () => {
  it('wraps its children and keeps them away from assistive technology and the pointer', () => {
    render(
      <ReededGlass>
        <span>behind the glass</span>
      </ReededGlass>
    )

    expect(glass()).toContainElement(screen.getByText('behind the glass'))
    expect(glass()).toHaveAttribute('aria-hidden', 'true')
    expect(glass()).toHaveClass('brickle:pointer-events-none')
  })

  it('runs vertical ribs by default, bending what is behind them sideways', () => {
    render(<ReededGlass />)

    expect(glass()).toHaveAttribute('data-orientation', 'vertical')
    expect(displacement()).toHaveAttribute('xChannelSelector', 'R')
    expect(displacement()).toHaveAttribute('yChannelSelector', 'G')
  })

  it('runs horizontal ribs that bend what is behind them up and down', () => {
    render(<ReededGlass orientation="horizontal" />)

    expect(glass()).toHaveAttribute('data-orientation', 'horizontal')
    expect(displacement()).toHaveAttribute('xChannelSelector', 'G')
    expect(displacement()).toHaveAttribute('yChannelSelector', 'R')
  })

  it('scales the bend with the rib width and refraction, and lies flat at zero', () => {
    const { rerender } = render(<ReededGlass ribWidth={20} refraction={0.5} />)
    expect(displacement()).toHaveAttribute('scale', '-10')

    rerender(<ReededGlass ribWidth={20} refraction={3} />)
    expect(displacement()).toHaveAttribute('scale', '-60')

    rerender(<ReededGlass ribWidth={20} refraction={0} />)
    expect(Number(displacement().getAttribute('scale'))).toBe(0)
  })

  it('slides what is behind the glass by the shift, on top of the bend', () => {
    const { rerender } = render(
      <ReededGlass ribWidth={20} refraction={0} shift={10} />
    )
    const ribs = () =>
      decodeURIComponent(
        document.querySelector('feImage')!.getAttribute('href')!
      )
    expect(displacement()).toHaveAttribute('scale', '-20')
    expect(ribs().match(/rgb\(255,128,0\)/g)).toHaveLength(2)

    rerender(<ReededGlass ribWidth={20} refraction={1} shift={-10} />)
    expect(displacement()).toHaveAttribute('scale', '-40')
    expect(ribs()).toContain("stop-color='rgb(0,128,0)'")
    expect(ribs()).toContain("stop-color='rgb(128,128,0)'")
  })

  it('lays a sheen over the ribs unless turned off', () => {
    const { rerender } = render(<ReededGlass />)
    expect(document.querySelector('feComposite')).toHaveAttribute(
      'operator',
      'atop'
    )
    expect(document.querySelectorAll('feImage')).toHaveLength(2)

    rerender(<ReededGlass sheen={false} />)
    expect(document.querySelector('feComposite')).toBeNull()
    expect(document.querySelectorAll('feImage')).toHaveLength(1)
  })

  it('keeps its filter when given a style of its own', () => {
    render(<ReededGlass style={{ opacity: 0.5 }} className="pane" />)

    const filterId = document.querySelector('filter')!.id
    expect(glass().style.filter).toBe(`url("#${filterId}")`)
    expect(glass().style.opacity).toBe('0.5')
    expect(glass()).toHaveClass('pane')
  })
})
