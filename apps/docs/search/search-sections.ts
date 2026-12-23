import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { compileSync } from '@mdx-js/mdx'

import type {
  NavigationLink,
  NavigationSection
} from '../components/navigation'
import rehypeTableOfContents, {
  collectHeadings,
  type HastRoot,
  type Heading
} from '../mdx/rehype-table-of-contents'

interface SearchSection {
  title: string
  pageTitle: string
  href: string
}

const EXCLUDED_HEADING = 'Usage'

function readHeadings(file: string): Heading[] {
  let headings: Heading[] = []
  compileSync(readFileSync(file, 'utf8'), {
    rehypePlugins: [
      rehypeTableOfContents,
      () => (root: HastRoot) => {
        headings = collectHeadings(root)
      }
    ]
  })
  return headings
}

function getPageSections(
  page: NavigationLink,
  directory: string
): SearchSection[] {
  const file = join(directory, page.href, 'page.mdx')
  if (!existsSync(file)) return []

  return readHeadings(file)
    .filter((heading) => heading.text !== EXCLUDED_HEADING)
    .map((heading) => ({
      title: heading.text,
      pageTitle: page.title,
      href: `${page.href}#${heading.id}`
    }))
}

function getSearchSections(
  navigation: NavigationSection[],
  directory: string
): SearchSection[] {
  return navigation
    .flatMap((group) => group.links)
    .flatMap((page) => getPageSections(page, directory))
}

export { getSearchSections }
