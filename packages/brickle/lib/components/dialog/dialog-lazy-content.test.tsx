import { Drawer } from '@lib/components/drawer'
import { ResponsiveDialog } from '@lib/components/responsive-dialog'
import { act, render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { Dialog } from './index'

function mockAnimations(dialog: HTMLDialogElement) {
  let animations: Pick<Animation, 'finished'>[] = []
  Object.defineProperty(dialog, 'getAnimations', { value: () => animations })
  return (finished: Promise<Animation>[]) => {
    animations = finished.map((promise) => ({ finished: promise }))
  }
}

function closeDialog(dialog: HTMLDialogElement) {
  return act(async () => {
    dialog.removeAttribute('open')
    await new Promise((resolve) => setTimeout(resolve, 10))
  })
}

describe.each([
  ['Dialog', Dialog],
  ['Drawer', Drawer],
  ['ResponsiveDialog', ResponsiveDialog]
])('Lazy %s', (_name, Component) => {
  function setup(props: { open?: boolean } = {}) {
    const { container } = render(
      <Component id="cart" lazy {...props}>
        <input aria-label="Brick name" />
      </Component>
    )
    const dialog = container.querySelector('dialog')
    if (!dialog) throw new Error('No dialog rendered')
    return { dialog, setAnimations: mockAnimations(dialog) }
  }

  const content = () => screen.queryByLabelText('Brick name')

  test('has no content until it opens', async () => {
    const { dialog } = setup()
    expect(content()).not.toBeInTheDocument()

    await act(async () => dialog.setAttribute('open', ''))

    expect(content()).toBeInTheDocument()
  })

  test('has its content in place before the browser shows it', () => {
    const { dialog } = setup()
    const event = Object.assign(new Event('beforetoggle'), { newState: 'open' })

    dialog.dispatchEvent(event)

    expect(dialog.open).toBe(false)
    expect(content()).toBeInTheDocument()
  })

  test('keeps its content until the closing animation ends', async () => {
    const { dialog, setAnimations } = setup({ open: true })
    const closing = Promise.withResolvers<Animation>()
    setAnimations([closing.promise])

    await closeDialog(dialog)
    expect(content()).toBeInTheDocument()

    await act(async () => closing.reject(new Error('Transition cancelled')))
    expect(content()).not.toBeInTheDocument()
  })

  test('keeps its content when it reopens while closing', async () => {
    const { dialog, setAnimations } = setup({ open: true })
    const closing = Promise.withResolvers<Animation>()
    setAnimations([closing.promise])

    await closeDialog(dialog)
    await act(async () => dialog.setAttribute('open', ''))
    await act(async () => closing.reject(new Error('Transition cancelled')))

    expect(content()).toBeInTheDocument()
  })
})
