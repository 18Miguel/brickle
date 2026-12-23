import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import {
  CommandPalette,
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList
} from './index'

async function renderPalette() {
  const user = userEvent.setup()
  const { container } = await act(async () =>
    render(
      <CommandPalette>
        <CommandPaletteInput aria-label="Search the docs" />
        <CommandPaletteList>
          <CommandPaletteGroup heading="Pages">
            <CommandPaletteItem asChild>
              <a href="#drawer">Drawer</a>
            </CommandPaletteItem>
          </CommandPaletteGroup>
          <CommandPaletteGroup heading="Actions">
            <CommandPaletteItem>Switch to dark</CommandPaletteItem>
          </CommandPaletteGroup>
        </CommandPaletteList>
        <CommandPaletteEmpty>No results</CommandPaletteEmpty>
      </CommandPalette>
    )
  )
  return { container, user, input: screen.getByRole('combobox') }
}

describe('Command Palette accessibility', () => {
  it('has no axe violations with results', async () => {
    const { container } = await renderPalette()

    await expect(container).toHaveNoViolations()
  })

  it('has no axe violations when nothing matches', async () => {
    const { container, user, input } = await renderPalette()
    await user.type(input, 'concrete')

    await expect(container).toHaveNoViolations()
  })

  it('is a combobox that controls a list with the same name', async () => {
    const { input } = await renderPalette()
    const list = screen.getByRole('listbox', { name: 'Search the docs' })

    expect(input).toHaveAttribute('aria-controls', list.id)
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('group', { name: 'Pages' })).toBeInTheDocument()
  })

  it('lets Tab leave after the last group', async () => {
    const { user, input } = await renderPalette()

    await user.tab()
    expect(input).toHaveFocus()
    await user.tab()
    expect(input).toHaveFocus()
    await user.tab()
    expect(document.body).toHaveFocus()
  })
})
