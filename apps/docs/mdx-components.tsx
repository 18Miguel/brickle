import type { MDXComponents } from 'mdx/types'
import { isValidElement, type ReactNode } from 'react'

import { ApiReference } from '@/components/api-reference'
import { CodeFigure } from '@/components/code-figure'
import { Example } from '@/components/example'
import { InstallCommand } from '@/components/install-command'
import {
  A,
  Blockquote,
  Code,
  H1,
  H2,
  H3,
  Li,
  Ol,
  P,
  Ul
} from '@/components/prose'
import { Table } from '@/components/table'
import {
  TableOfContents,
  TableOfContentsLink
} from '@/components/table-of-contents'

function Pre({ children }: { children?: ReactNode }) {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(children))
    return <pre>{children}</pre>

  const code = children.props.children
  if (typeof code !== 'string') return <pre>{children}</pre>

  const language = children.props.className?.replace('language-', '') ?? 'text'
  return <CodeFigure code={code} language={language} />
}

const components: MDXComponents = {
  h1: H1,
  h2: H2,
  h3: H3,
  p: P,
  ul: Ul,
  ol: Ol,
  li: Li,
  a: A,
  code: Code,
  blockquote: Blockquote,
  pre: Pre,
  ApiReference,
  Example,
  InstallCommand,
  Table,
  TableOfContents,
  TableOfContentsLink
}

export function useMDXComponents(): MDXComponents {
  return components
}
