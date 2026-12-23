// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { expect, it } from 'vitest'

import {
  CommandPalette,
  CommandPaletteEmpty,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList
} from './index'

it('renders every item as a working link before hydration', () => {
  expect(typeof window).toBe('undefined')

  const html = renderToString(
    <CommandPalette>
      <CommandPaletteInput aria-label="Search" />
      <CommandPaletteList>
        <CommandPaletteItem asChild>
          <a href="/drawer">Drawer</a>
        </CommandPaletteItem>
      </CommandPaletteList>
      <CommandPaletteEmpty>No results</CommandPaletteEmpty>
    </CommandPalette>
  )

  const [link] = /<a[^>]*>/.exec(html) ?? []
  expect(link).toContain('href="/drawer"')
  expect(link).not.toMatch(/\s(hidden|tabindex)=/i)
  expect(html).toMatch(/<div hidden=""[^>]*>No results/)
})
