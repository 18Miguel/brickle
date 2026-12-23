interface HastText {
  type: 'text'
  value: string
}

interface HastElement {
  type: 'element'
  tagName: string
  properties: Record<string, unknown>
  children: HastNode[]
}

interface MdxJsxElement {
  type: 'mdxJsxFlowElement'
  name: string
  attributes: { type: 'mdxJsxAttribute'; name: string; value: string }[]
  children: HastNode[]
}

type HastNode =
  | HastText
  | HastElement
  | MdxJsxElement
  | { type: string; children?: HastNode[] }

interface HastRoot {
  type: 'root'
  children: HastNode[]
}

interface Heading {
  id: string
  text: string
  depth: number
}

function isElement(node: HastNode): node is HastElement {
  return node.type === 'element'
}

function textOf(node: HastNode): string {
  if ('value' in node) return node.value
  return 'children' in node ? (node.children ?? []).map(textOf).join('') : ''
}

function jsx(
  name: string,
  attributes: Record<string, string>,
  children: HastNode[]
): MdxJsxElement {
  return {
    type: 'mdxJsxFlowElement',
    name,
    attributes: Object.entries(attributes).map(([key, value]) => ({
      type: 'mdxJsxAttribute',
      name: key,
      value
    })),
    children
  }
}

function text(value: string): HastText {
  return { type: 'text', value }
}

const HEADING_TAG_NAMES = new Set(['h2', 'h3', 'h4', 'h5', 'h6'])

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\p{Letter}\p{Number}\s-]/gu, '')
    .replace(/\s/g, '-')
}

function addHeadingIds(node: HastNode, usedIds: Map<string, number>): void {
  if (isElement(node) && HEADING_TAG_NAMES.has(node.tagName)) {
    if (typeof node.properties['id'] === 'string') return

    const slug = toSlug(textOf(node))
    const count = usedIds.get(slug) ?? 0
    usedIds.set(slug, count + 1)
    node.properties['id'] = count === 0 ? slug : `${slug}-${count}`
    return
  }

  if ('children' in node)
    for (const child of node.children ?? []) addHeadingIds(child, usedIds)
}

function collectHeadings(root: HastRoot): Heading[] {
  return root.children.filter(isElement).flatMap((node) => {
    const depth = { h2: 2, h3: 3 }[node.tagName]
    const id = node.properties['id']
    return depth && typeof id === 'string'
      ? [{ id, text: textOf(node), depth }]
      : []
  })
}

function rehypeTableOfContents() {
  return (root: HastRoot) => {
    addHeadingIds(root, new Map())
    const headings = collectHeadings(root)
    if (headings.length === 0) return

    root.children.push(
      jsx(
        'TableOfContents',
        {},
        headings.map((heading) =>
          jsx(
            'TableOfContentsLink',
            { href: `#${heading.id}`, depth: String(heading.depth) },
            [text(heading.text)]
          )
        )
      )
    )
  }
}

export default rehypeTableOfContents
export { collectHeadings, type HastRoot, type Heading }
