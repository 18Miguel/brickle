import { fireEvent, render } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Drawer, DrawerHandle } from './index'

type Side = 'top' | 'right' | 'bottom' | 'left'
type ClosedBy = 'any' | 'closerequest' | 'none' | undefined

function setup(options: { side?: Side; closedby?: ClosedBy } = {}) {
  const side = options.side ?? 'bottom'
  const closedby = 'closedby' in options ? options.closedby : 'any'
  const { getByTestId } = render(
    <Drawer
      id="drag-drawer"
      data-testid="drag-drawer"
      side={side}
      closedby={closedby}
    >
      <DrawerHandle data-testid="drag-handle" />
    </Drawer>
  )
  const dialog = getByTestId('drag-drawer')
  const handle = getByTestId('drag-handle')

  const setPointerCapture = vi.fn()
  const requestClose = vi.fn()
  const close = vi.fn()
  handle.setPointerCapture = setPointerCapture

  if (!(dialog instanceof HTMLDialogElement))
    throw new Error('Invalid dialog element')

  dialog.requestClose = requestClose
  dialog.close = close
  Object.defineProperty(dialog, 'offsetHeight', { value: 400 })
  Object.defineProperty(dialog, 'offsetWidth', { value: 300 })

  function pointer(clientX: number, clientY: number) {
    return { button: 0, pointerId: 1, clientX, clientY }
  }

  return { dialog, handle, setPointerCapture, requestClose, close, pointer }
}

describe('DrawerHandle', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test.each<[Side, number, number]>([
    ['bottom', 0, 150],
    ['top', 0, -150],
    ['right', 120, 0],
    ['left', -120, 0]
  ])('dismisses a %s drawer past the threshold', (side, deltaX, deltaY) => {
    const { handle, requestClose, pointer } = setup({ side })

    fireEvent.pointerDown(handle, pointer(0, 0))
    fireEvent.pointerMove(handle, pointer(deltaX, deltaY))
    fireEvent.pointerUp(handle, pointer(deltaX, deltaY))

    expect(requestClose).toHaveBeenCalledTimes(1)
  })

  test('snaps back below the threshold', () => {
    const { dialog, handle, requestClose, close, pointer } = setup()

    fireEvent.pointerDown(handle, pointer(0, 0))
    fireEvent.pointerMove(handle, pointer(0, 100))
    fireEvent.pointerUp(handle, pointer(0, 100))

    expect(requestClose).not.toHaveBeenCalled()
    expect(close).not.toHaveBeenCalled()
    expect(dialog.style.translate).toBe('')
    expect(dialog.hasAttribute('data-dragging')).toBe(false)
  })

  test('clamps dragging in the opening direction', () => {
    const { dialog, handle, pointer } = setup()

    fireEvent.pointerDown(handle, pointer(0, 0))
    fireEvent.pointerMove(handle, pointer(0, -50))

    expect(dialog.style.translate).toBe('0px')
  })

  test('marks the dialog as dragging only while dragging', () => {
    const { dialog, handle, pointer } = setup()

    fireEvent.pointerDown(handle, pointer(0, 0))
    expect(dialog.hasAttribute('data-dragging')).toBe(true)

    fireEvent.pointerMove(handle, pointer(0, 80))
    expect(dialog.hasAttribute('data-dragging')).toBe(true)
    expect(dialog.style.translate).toBe('0px 80px')

    fireEvent.pointerUp(handle, pointer(0, 80))
    expect(dialog.hasAttribute('data-dragging')).toBe(false)
  })

  test('dismisses on a fast flick below the threshold', () => {
    const { handle, requestClose, pointer } = setup()

    fireEvent.pointerDown(handle, pointer(0, 0))
    vi.advanceTimersByTime(16)
    fireEvent.pointerMove(handle, pointer(0, 40))
    vi.advanceTimersByTime(16)
    fireEvent.pointerMove(handle, pointer(0, 80))
    vi.advanceTimersByTime(8)
    fireEvent.pointerUp(handle, pointer(0, 80))

    expect(requestClose).toHaveBeenCalledTimes(1)
  })

  test('snaps back on a slow drag below the threshold', () => {
    const { handle, requestClose, pointer } = setup()

    fireEvent.pointerDown(handle, pointer(0, 0))
    vi.advanceTimersByTime(200)
    fireEvent.pointerMove(handle, pointer(0, 40))
    vi.advanceTimersByTime(200)
    fireEvent.pointerMove(handle, pointer(0, 80))
    fireEvent.pointerUp(handle, pointer(0, 80))

    expect(requestClose).not.toHaveBeenCalled()
  })

  test('snaps back when a flick stops before release', () => {
    const { handle, requestClose, pointer } = setup()

    fireEvent.pointerDown(handle, pointer(0, 0))
    vi.advanceTimersByTime(16)
    fireEvent.pointerMove(handle, pointer(0, 80))
    vi.advanceTimersByTime(300)
    fireEvent.pointerUp(handle, pointer(0, 80))

    expect(requestClose).not.toHaveBeenCalled()
  })

  test('ignores a flick in the opening direction', () => {
    const { handle, requestClose, pointer } = setup()

    fireEvent.pointerDown(handle, pointer(0, 0))
    vi.advanceTimersByTime(16)
    fireEvent.pointerMove(handle, pointer(0, -80))
    vi.advanceTimersByTime(8)
    fireEvent.pointerUp(handle, pointer(0, -80))

    expect(requestClose).not.toHaveBeenCalled()
  })

  test('ignores dragging with closedby none', () => {
    const { dialog, handle, setPointerCapture, requestClose, close, pointer } =
      setup({ closedby: 'none' })

    fireEvent.pointerDown(handle, pointer(0, 0))
    fireEvent.pointerMove(handle, pointer(0, 300))
    fireEvent.pointerUp(handle, pointer(0, 300))

    expect(setPointerCapture).not.toHaveBeenCalled()
    expect(dialog.hasAttribute('data-dragging')).toBe(false)
    expect(dialog.style.translate).toBe('')
    expect(requestClose).not.toHaveBeenCalled()
    expect(close).not.toHaveBeenCalled()
  })

  test('dismisses with closedby closerequest', () => {
    const { handle, requestClose, pointer } = setup({
      closedby: 'closerequest'
    })

    fireEvent.pointerDown(handle, pointer(0, 0))
    fireEvent.pointerUp(handle, pointer(0, 150))

    expect(requestClose).toHaveBeenCalledTimes(1)
  })

  test('dismisses when closedby is absent', () => {
    const { dialog, handle, requestClose, pointer } = setup()
    dialog.removeAttribute('closedby')

    expect(dialog.hasAttribute('closedby')).toBe(false)

    fireEvent.pointerDown(handle, pointer(0, 0))
    fireEvent.pointerUp(handle, pointer(0, 150))

    expect(requestClose).toHaveBeenCalledTimes(1)
  })

  test('never dismisses on pointer cancel', () => {
    const { dialog, handle, requestClose, close, pointer } = setup()

    fireEvent.pointerDown(handle, pointer(0, 0))
    fireEvent.pointerMove(handle, pointer(0, 300))
    fireEvent.pointerCancel(handle, pointer(0, 300))
    fireEvent.pointerUp(handle, pointer(0, 300))

    expect(requestClose).not.toHaveBeenCalled()
    expect(close).not.toHaveBeenCalled()
    expect(dialog.style.translate).toBe('')
  })

  test('falls back to close without requestClose', () => {
    const { dialog, handle, close, pointer } = setup()
    delete (dialog as Partial<HTMLDialogElement>).requestClose

    fireEvent.pointerDown(handle, pointer(0, 0))
    fireEvent.pointerUp(handle, pointer(0, 150))

    expect(close).toHaveBeenCalledTimes(1)
  })

  test('renders on the server', () => {
    const markup = renderToStaticMarkup(
      <Drawer id="drag-drawer">
        <DrawerHandle />
      </Drawer>
    )

    expect(markup).toContain('data-brickle="drawer-handle"')
    expect(markup).toContain('aria-hidden="true"')
  })
})
