// @vitest-environment jsdom

import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { BrickWall } from './brick-wall'

type VisibilityCallback = (
  entries: Pick<IntersectionObserverEntry, 'isIntersecting' | 'target'>[]
) => void

const observers = new Set<FakeIntersectionObserver>()

class FakeIntersectionObserver {
  private targets = new Set<Element>()

  constructor(private callback: VisibilityCallback) {}

  observe(target: Element) {
    this.targets.add(target)
    observers.add(this)
  }

  disconnect() {
    this.targets.clear()
    observers.delete(this)
  }

  report(isIntersecting: boolean) {
    this.callback(
      [...this.targets].map((target) => ({ target, isIntersecting }))
    )
  }
}

function scrollWall(position: 'into view' | 'out of view') {
  for (const observer of observers) observer.report(position === 'into view')
}

function setup() {
  const { unmount } = render(<BrickWall />)
  const mutations = new MutationObserver(() => {})
  mutations.observe(document, { attributes: true, subtree: true })

  const movePointer = (clientX: number, clientY: number) => {
    fireEvent.pointerMove(window, { clientX, clientY })
    return new Set(mutations.takeRecords().map((record) => record.target))
  }

  const findGlow = () => {
    const [glow] = movePointer(1, 1)
    if (!(glow instanceof HTMLElement)) throw new Error('No glow rendered')
    return glow
  }

  return { findGlow, movePointer, unmount }
}

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
})

afterEach(() => {
  cleanup()
  observers.clear()
  vi.unstubAllGlobals()
})

describe('Brick wall', () => {
  test('moves the glow without touching the bricks', () => {
    const { movePointer } = setup()
    const [glow, ...others] = movePointer(120, 80)

    expect(glow).toBeDefined()
    expect(glow?.hasChildNodes()).toBe(false)
    expect(others).toEqual([])
  })

  test('pauses the drift while the wall is out of view', () => {
    const glow = setup().findGlow()

    scrollWall('out of view')
    expect(glow.style.animationPlayState).toBe('paused')

    scrollWall('into view')
    expect(glow.style.animationPlayState).toBe('running')
  })

  test('stops following and watching once unmounted', () => {
    const { findGlow, unmount } = setup()
    const glow = findGlow()
    const { translate } = glow.style
    unmount()
    fireEvent.pointerMove(window, { clientX: 300, clientY: 200 })

    expect(translate).not.toBe('')
    expect(glow.style.translate).toBe(translate)
    expect(observers.size).toBe(0)
  })
})
