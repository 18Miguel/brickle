import {
  act,
  createEvent,
  fireEvent,
  render,
  screen
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  type ComponentProps,
  createRef,
  type KeyboardEvent,
  type ReactNode,
  Suspense,
  use
} from 'react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import {
  CommandPalette,
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList
} from './index'

const scrollIntoView = vi.fn()

beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView
})

function Bricks() {
  return (
    <>
      <CommandPaletteGroup heading="Bricks">
        <CommandPaletteItem>Red brick</CommandPaletteItem>
        <CommandPaletteItem keywords={['clay', 'terracotta']}>
          Orange brick
        </CommandPaletteItem>
      </CommandPaletteGroup>
      <CommandPaletteItem>Façade</CommandPaletteItem>
    </>
  )
}

async function setup(
  children: ReactNode = <Bricks />,
  props: ComponentProps<typeof CommandPalette> = {}
) {
  const user = userEvent.setup()
  const palette = (items: ReactNode) => (
    <CommandPalette {...props}>
      <CommandPaletteInput aria-label="Search bricks" />
      <CommandPaletteList>{items}</CommandPaletteList>
      <CommandPaletteEmpty>No bricks found</CommandPaletteEmpty>
    </CommandPalette>
  )
  const { rerender } = await act(async () => render(palette(children)))
  const input = screen.getByRole('combobox', { name: 'Search bricks' })
  await user.click(input)
  return {
    user,
    input,
    rerender: (items: ReactNode) => act(async () => rerender(palette(items)))
  }
}

const optionNames = () =>
  screen.queryAllByRole('option').map((option) => option.textContent)
const activeName = () =>
  screen.queryByRole('option', { selected: true })?.textContent

describe('Command Palette filtering', () => {
  test('shows every item before a search', async () => {
    await setup()
    expect(optionNames()).toEqual(['Red brick', 'Orange brick', 'Façade'])
  })

  test.each([
    ['ignores case', 'RED', ['Red brick']],
    ['ignores accents', 'facade', ['Façade']],
    ['needs every word, in any order', 'brick or', ['Orange brick']],
    ['looks in the keywords', 'terra', ['Orange brick']],
    ['keeps the written order', 'e', ['Red brick', 'Orange brick', 'Façade']],
    ['ignores surrounding spaces', '  red ', ['Red brick']]
  ])('%s', async (_name, query, expected) => {
    const { user } = await setup()
    await user.keyboard(query)
    expect(optionNames()).toEqual(expected)
  })

  test('leaves filtering to the consumer when asked', async () => {
    const { user } = await setup(<Bricks />, { filter: false })
    await user.keyboard('concrete')
    expect(optionNames()).toHaveLength(3)
  })

  test('says when nothing matches, and hides the list', async () => {
    const { user, input } = await setup()
    expect(screen.getByText('No bricks found')).not.toBeVisible()

    await user.keyboard('concrete')

    expect(screen.getByRole('status')).toHaveTextContent('No bricks found')
    expect(screen.getByText('No bricks found')).toBeVisible()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  test('follows an input value set by the consumer', async () => {
    const palette = (value: string) => (
      <CommandPalette>
        <CommandPaletteInput aria-label="Search" value={value} readOnly />
        <CommandPaletteList>
          <Bricks />
        </CommandPaletteList>
      </CommandPalette>
    )
    const { rerender } = await act(async () => render(palette('')))
    await act(async () => rerender(palette('red')))
    expect(optionNames()).toEqual(['Red brick'])
  })
})

describe('Command Palette active item', () => {
  test('starts at the first item without scrolling the page', async () => {
    const { input } = await setup()
    const first = screen.getByRole('option', { name: 'Red brick' })

    expect(activeName()).toBe('Red brick')
    expect(first).toHaveAttribute('data-active')
    expect(input).toHaveAttribute('aria-activedescendant', first.id)
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  test('moves with the arrows, wraps, and keeps focus in the input', async () => {
    const { user, input } = await setup()

    await user.keyboard('{ArrowDown}')
    expect(activeName()).toBe('Orange brick')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(activeName()).toBe('Red brick')
    await user.keyboard('{ArrowUp}')
    expect(activeName()).toBe('Façade')
    expect(input).toHaveFocus()
    expect(scrollIntoView).toHaveBeenCalled()
  })

  test('goes back to the first match on a new search', async () => {
    const { user } = await setup()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    await user.keyboard('brick')
    expect(activeName()).toBe('Red brick')
  })

  test('skips disabled items', async () => {
    const { user } = await setup(
      <>
        <CommandPaletteItem disabled>Sold out</CommandPaletteItem>
        <CommandPaletteItem>Red brick</CommandPaletteItem>
        <CommandPaletteItem disabled>Broken</CommandPaletteItem>
        <CommandPaletteItem>Blue brick</CommandPaletteItem>
      </>
    )
    expect(activeName()).toBe('Red brick')
    await user.keyboard('{ArrowDown}')
    expect(activeName()).toBe('Blue brick')
  })

  test('follows the pointer without scrolling', async () => {
    await setup()
    const option = screen.getByRole('option', { name: 'Façade' })
    const move = (movementX: number) =>
      fireEvent(
        option,
        Object.defineProperty(createEvent.pointerMove(option), 'movementX', {
          value: movementX
        })
      )

    move(0)
    expect(activeName()).toBe('Red brick')
    move(1)
    expect(activeName()).toBe('Façade')
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  test('keeps up with items added and removed', async () => {
    const { user, rerender } = await setup()
    await user.keyboard('{ArrowDown}')

    await rerender(
      <>
        <CommandPaletteItem key="new">New brick</CommandPaletteItem>
        <CommandPaletteItem key="old">Old brick</CommandPaletteItem>
      </>
    )

    expect(optionNames()).toEqual(['New brick', 'Old brick'])
    expect(activeName()).toBe('New brick')
  })
})

describe('Command Palette groups', () => {
  const groups = (
    <>
      <CommandPaletteItem>Façade</CommandPaletteItem>
      <CommandPaletteGroup heading="Bricks">
        <CommandPaletteItem disabled>Sold out brick</CommandPaletteItem>
        <CommandPaletteItem>Red brick</CommandPaletteItem>
        <CommandPaletteItem>Blue brick</CommandPaletteItem>
      </CommandPaletteGroup>
      <CommandPaletteGroup heading="Tools">
        <CommandPaletteItem>Trowel</CommandPaletteItem>
        <CommandPaletteItem>Brick hammer</CommandPaletteItem>
      </CommandPaletteGroup>
    </>
  )

  async function setupInModal(extra?: ReactNode, empty?: ReactNode) {
    const user = userEvent.setup()
    vi.spyOn(HTMLDialogElement.prototype, 'matches').mockImplementation(
      (selector) => selector === ':modal'
    )
    await act(async () =>
      render(
        <dialog open>
          <CommandPalette>
            <CommandPaletteInput aria-label="Search" />
            <CommandPaletteList>{groups}</CommandPaletteList>
            <CommandPaletteEmpty>{empty}</CommandPaletteEmpty>
          </CommandPalette>
          {extra}
        </dialog>
      )
    )
    await user.click(screen.getByRole('combobox'))
    return { user, input: screen.getByRole('combobox') }
  }

  test('jump with Tab to the first enabled item of each one', async () => {
    const { user, input } = await setup(groups)
    await user.tab()
    expect(activeName()).toBe('Red brick')
    await user.keyboard('{ArrowDown}')
    await user.tab()
    expect(activeName()).toBe('Trowel')
    expect(input).toHaveFocus()
  })

  test('jump back with Shift+Tab', async () => {
    const { user, input } = await setup(groups)
    await user.keyboard('{ArrowUp}')
    expect(activeName()).toBe('Brick hammer')
    await user.tab({ shift: true })
    expect(activeName()).toBe('Red brick')
    await user.tab({ shift: true })
    expect(activeName()).toBe('Façade')
    expect(input).toHaveFocus()
    await user.tab({ shift: true })
    expect(input).not.toHaveFocus()
  })

  test('skip the ones that no longer match', async () => {
    const { user } = await setup(groups)
    await user.keyboard('a')
    expect(optionNames()).toEqual(['Façade', 'Brick hammer'])
    await user.tab()
    expect(activeName()).toBe('Brick hammer')
  })

  test('start over in a modal with nothing else to focus', async () => {
    const { user, input } = await setupInModal()
    await user.tab({ shift: true })
    expect(activeName()).toBe('Trowel')
    await user.tab()
    expect(activeName()).toBe('Façade')
    expect(input).toHaveFocus()
  })

  test('keep focus in a modal when nothing matches', async () => {
    const { user, input } = await setupInModal()
    await user.keyboard('concrete')
    await user.tab()
    expect(input).toHaveFocus()
    await user.tab({ shift: true })
    expect(input).toHaveFocus()
  })

  test('start over in a modal whose other controls are hidden', async () => {
    const { user, input } = await setupInModal(
      undefined,
      <button type="button">Clear search</button>
    )
    const clearButton = screen.getByText('Clear search')
    clearButton.checkVisibility = () => !clearButton.closest('[hidden]')

    await user.tab({ shift: true })
    expect(activeName()).toBe('Trowel')
    expect(input).toHaveFocus()

    await user.keyboard('concrete')
    await user.tab()
    expect(clearButton).toHaveFocus()
  })

  test('give way to another control in a modal', async () => {
    const { user } = await setupInModal(<button type="button">Close</button>)
    await user.tab()
    await user.tab()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
  })

  test('leave Tab with a modifier to the browser', async () => {
    await setup(groups)
    const input = screen.getByRole('combobox')
    const isDefaultAllowed = fireEvent.keyDown(input, {
      key: 'Tab',
      ctrlKey: true
    })
    expect(isDefaultAllowed).toBe(true)
    expect(activeName()).toBe('Façade')
  })

  test('scroll their heading into view', async () => {
    const { user } = await setup(groups)
    await user.tab()
    expect(scrollIntoView.mock.contexts).toContain(screen.getByText('Bricks'))
  })

  test('keep focus in the input when their heading is clicked', async () => {
    const { user, input } = await setup(groups)
    await user.click(screen.getByText('Bricks'))
    expect(input).toHaveFocus()
  })
})

describe('Command Palette choice', () => {
  async function setupInDialog(item: (onClick: () => void) => ReactNode) {
    const onClick = vi.fn()
    const user = userEvent.setup()
    const { container } = await act(async () =>
      render(
        <dialog open>
          <CommandPalette>
            <CommandPaletteInput aria-label="Search" />
            <CommandPaletteList>{item(onClick)}</CommandPaletteList>
          </CommandPalette>
        </dialog>
      )
    )
    const dialog = container.querySelector('dialog')
    if (!dialog) throw new Error('No dialog rendered')
    dialog.close = vi.fn(() => dialog.removeAttribute('open'))
    await user.click(screen.getByRole('combobox'))
    return { user, onClick, dialog, option: screen.getByRole('option') }
  }

  const link = (props: ComponentProps<'a'> = {}) => (
    <CommandPaletteItem asChild>
      <a href="#red" {...props}>
        Red brick
      </a>
    </CommandPaletteItem>
  )

  test('clicks the active item on Enter and closes the dialog', async () => {
    const { user, onClick, dialog } = await setupInDialog((handleClick) => (
      <CommandPaletteItem onClick={handleClick}>Build</CommandPaletteItem>
    ))
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(dialog.open).toBe(false)
  })

  test('closes the dialog on a link click', async () => {
    const { user, onClick, dialog, option } = await setupInDialog(
      (handleClick) => link({ onClick: handleClick })
    )
    await user.click(option)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(dialog.open).toBe(false)
  })

  test('keeps the dialog open with keepOpen, and focus in the input', async () => {
    const { user, dialog, option } = await setupInDialog(() => (
      <CommandPaletteItem keepOpen>Repaint</CommandPaletteItem>
    ))
    await user.click(option)
    expect(dialog.open).toBe(true)
    expect(screen.getByRole('combobox')).toHaveFocus()
  })

  test.each([
    ['with Ctrl held', {}, { ctrlKey: true }],
    ['with ⌘ held', {}, { metaKey: true }],
    ['with target="_blank"', { target: '_blank' }, {}],
    ['with a named target', { target: 'docs' }, {}]
  ])('keeps the dialog open for a link %s', async (_name, props, keys) => {
    const { dialog } = await setupInDialog(() =>
      link({ ...props, onClick: (event) => event.preventDefault() })
    )
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter', ...keys })
    expect(dialog.open).toBe(true)
  })

  test('closes the dialog for a link with target="_self"', async () => {
    const { user, dialog } = await setupInDialog(() =>
      link({ target: '_self' })
    )
    await user.keyboard('{Enter}')
    expect(dialog.open).toBe(false)
  })

  test('ignores a click on a disabled link', async () => {
    const { onClick, dialog, option } = await setupInDialog((handleClick) =>
      link({ 'aria-disabled': true, onClick: handleClick })
    )
    const isDefaultAllowed = fireEvent.click(option)
    expect(isDefaultAllowed).toBe(false)
    expect(onClick).not.toHaveBeenCalled()
    expect(dialog.open).toBe(true)
  })

  test.each([
    ['while an input method is composing', { isComposing: true }],
    ['that ends a composition in Safari', { keyCode: 229 }]
  ])('ignores Enter %s', async (_name, init) => {
    const { onClick } = await setupInDialog((handleClick) => (
      <CommandPaletteItem onClick={handleClick}>Build</CommandPaletteItem>
    ))
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter', ...init })
    expect(onClick).not.toHaveBeenCalled()
  })

  test('never submits a surrounding form', async () => {
    const { user } = await setup()
    await user.keyboard('concrete')
    const isDefaultAllowed = fireEvent.keyDown(screen.getByRole('combobox'), {
      key: 'Enter'
    })
    expect(isDefaultAllowed).toBe(false)
  })
})

describe('Command Palette alongside React', () => {
  test('hides a group while none of its items match', async () => {
    const { user } = await setup()
    await user.keyboard('facade')
    expect(screen.queryByRole('group')).not.toBeInTheDocument()

    await user.clear(screen.getByRole('combobox'))
    expect(screen.getByRole('group', { name: 'Bricks' })).toBeVisible()
  })

  test('keeps the search and the active item when an item changes', async () => {
    const items = (label: string) => (
      <>
        <CommandPaletteItem>Red brick</CommandPaletteItem>
        <CommandPaletteItem className={label}>{label} brick</CommandPaletteItem>
        <CommandPaletteItem>Façade</CommandPaletteItem>
      </>
    )
    const { user, rerender } = await setup(items('Blue'))
    await user.keyboard('brick{ArrowDown}')
    await rerender(items('Green'))

    expect(optionNames()).toEqual(['Red brick', 'Green brick'])
    expect(activeName()).toBe('Green brick')
  })

  test('runs the consumer handlers and sets the consumer ref', async () => {
    const onKeyDown = vi.fn((event: KeyboardEvent) => event.preventDefault())
    const ref = createRef<HTMLDivElement>()
    const { user } = await setup(<Bricks />, { onKeyDown, ref })
    await user.keyboard('{ArrowDown}')

    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(activeName()).toBe('Red brick')
    expect(ref.current).toHaveAttribute('data-brickle', 'command-palette')
  })

  test('keeps the search when React hydrates items that streamed in', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const isServer = { current: true }
    const { promise, resolve } = Promise.withResolvers<void>()

    function LateItem() {
      if (!isServer.current) use(promise)
      return <CommandPaletteItem>Late brick</CommandPaletteItem>
    }
    const palette = (
      <CommandPalette>
        <CommandPaletteInput aria-label="Search" />
        <CommandPaletteList>
          <CommandPaletteItem>Red brick</CommandPaletteItem>
          <Suspense fallback={null}>
            <CommandPaletteGroup heading="Late">
              <LateItem />
            </CommandPaletteGroup>
          </Suspense>
        </CommandPaletteList>
      </CommandPalette>
    )

    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(palette)
    isServer.current = false
    await act(async () => render(palette, { container, hydrate: true }))
    const lateItem = screen.getByRole('option', { name: 'Late brick' })
    await userEvent.type(screen.getByRole('combobox'), 'late')
    expect(activeName()).toBe('Late brick')

    await act(async () => resolve())

    expect(screen.getByRole('option')).toBe(lateItem)
    expect(activeName()).toBe('Late brick')
  })
})
