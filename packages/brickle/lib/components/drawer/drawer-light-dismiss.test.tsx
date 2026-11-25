import { fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { Drawer } from './index'

type ClosedBy = 'any' | 'closerequest' | 'none'

function setup(closedby: ClosedBy = 'any') {
  const { getByTestId } = render(
    <Drawer id="light-drawer" data-testid="light-drawer" closedby={closedby}>
      <p data-testid="light-content">Bricks</p>
    </Drawer>
  )
  const dialog = getByTestId('light-drawer')
  if (!(dialog instanceof HTMLDialogElement))
    throw new Error('Invalid dialog element')

  const requestClose = vi.fn()
  dialog.requestClose = requestClose
  dialog.getBoundingClientRect = () =>
    DOMRect.fromRect({ x: 0, y: 600, width: 400, height: 200 })

  function press(target: Element, clientX: number, clientY: number) {
    fireEvent.pointerDown(target, { clientX, clientY })
    fireEvent.click(target, { clientX, clientY })
  }

  return { dialog, content: getByTestId('light-content'), requestClose, press }
}

describe('Drawer light dismiss fallback', () => {
  afterEach(() => {
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).closedBy
  })

  test('closes on a click on the backdrop', () => {
    const { dialog, requestClose, press } = setup()

    press(dialog, 200, 100)

    expect(requestClose).toHaveBeenCalledTimes(1)
  })

  test('ignores a click inside the drawer', () => {
    const { dialog, content, requestClose, press } = setup()

    press(dialog, 200, 700)
    press(content, 200, 700)

    expect(requestClose).not.toHaveBeenCalled()
  })

  test('ignores a press that starts inside the drawer', () => {
    const { dialog, requestClose } = setup()

    fireEvent.pointerDown(dialog, { clientX: 200, clientY: 700 })
    fireEvent.click(dialog, { clientX: 200, clientY: 100 })

    expect(requestClose).not.toHaveBeenCalled()
  })

  test.each<ClosedBy>(['closerequest', 'none'])(
    'ignores the backdrop with closedby %s',
    (closedby) => {
      const { dialog, requestClose, press } = setup(closedby)

      press(dialog, 200, 100)

      expect(requestClose).not.toHaveBeenCalled()
    }
  )

  test('leaves the backdrop to the browser when closedby is native', () => {
    Object.defineProperty(HTMLDialogElement.prototype, 'closedBy', {
      configurable: true,
      value: 'any'
    })
    const { dialog, requestClose, press } = setup()

    press(dialog, 200, 100)

    expect(requestClose).not.toHaveBeenCalled()
  })
})
