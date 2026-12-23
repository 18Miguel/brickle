import { existsSync, globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { evaluateSync } from '@mdx-js/mdx'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as runtime from 'react/jsx-runtime'
import { describe, expect, it } from 'vitest'

import { NAVIGATION } from '../components/navigation'
import rehypeTableOfContents from '../mdx/rehype-table-of-contents'
import { getSearchSections } from './search-sections'

const PAGES_DIRECTORY = fileURLToPath(new URL('../app/(docs)', import.meta.url))

const PAGE_COMPONENTS = {
  ApiReference: () => null,
  Example: () => null,
  InstallCommand: () => null,
  Table: () => null,
  TableOfContents: () => null,
  TableOfContentsLink: () => null
}

function renderedIds(file: string) {
  const { default: Page } = evaluateSync(readFileSync(file, 'utf8'), {
    ...runtime,
    rehypePlugins: [rehypeTableOfContents]
  })
  const html = renderToStaticMarkup(
    createElement(Page, { components: PAGE_COMPONENTS })
  )
  return [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id)
}

describe('getSearchSections', () => {
  const sections = getSearchSections(NAVIGATION, PAGES_DIRECTORY)
  const links = NAVIGATION.flatMap((group) => group.links)

  it('lists every documentation page', () => {
    const hrefs = globSync('docs/**/page.{mdx,tsx}', {
      cwd: PAGES_DIRECTORY
    }).map(
      (file) => `/${file.replaceAll('\\', '/').replace(/\/page\.\w+$/, '')}`
    )

    expect(hrefs).not.toHaveLength(0)
    expect(links.map((page) => page.href).toSorted()).toEqual(hrefs.toSorted())
  })

  it('lists the headings of a page in order, with the page they belong to', () => {
    expect(
      sections.filter((section) => section.pageTitle === 'Command Palette')
    ).toEqual(
      [
        ['API reference', 'api-reference'],
        ['Choosing an item', 'choosing-an-item'],
        ['Moving between groups', 'moving-between-groups'],
        ['Filtering', 'filtering'],
        ['Opening it with ⌘K', 'opening-it-with-k'],
        ['Styling the active item', 'styling-the-active-item'],
        ['Separating groups', 'separating-groups'],
        ['Accessibility', 'accessibility']
      ].map(([title, id]) => ({
        title,
        pageTitle: 'Command Palette',
        href: `/docs/components/command-palette#${id}`
      }))
    )
  })

  it('lists the sections in the order of the navigation', () => {
    const pageTitles = new Set(sections.map((section) => section.pageTitle))

    expect([...pageTitles]).toEqual([
      'Installation',
      'Styling',
      'Button',
      'Code Block',
      'Command Palette',
      'Dialog',
      'Drawer',
      'Alert Drawer',
      'Responsive Dialog',
      'Dot Pattern',
      'Reeded Glass',
      'Slot',
      'useMediaQuery',
      'useReducedMotion'
    ])
  })

  it.each(
    links.filter(({ href }) =>
      existsSync(join(PAGES_DIRECTORY, href, 'page.mdx'))
    )
  )('links to ids that the rendered $title page has', ({ href }) => {
    const ids = sections
      .map((section) => section.href.split('#'))
      .filter(([page]) => page === href)
      .map(([, id]) => id)

    expect(ids).not.toHaveLength(0)
    expect(renderedIds(join(PAGES_DIRECTORY, href, 'page.mdx'))).toEqual(
      expect.arrayContaining(ids)
    )
  })

  it('lists the Changelog as a page only', () => {
    expect(links.map((page) => page.title)).toContain('Changelog')
    expect(sections.map((section) => section.pageTitle)).not.toContain(
      'Changelog'
    )
  })

  it('leaves out Usage, which the page entry already leads to', () => {
    expect(sections.map((section) => section.title)).not.toContain('Usage')
  })
})
