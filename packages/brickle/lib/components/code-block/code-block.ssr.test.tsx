// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { CodeBlock } from './code-block'
import { CodeBlockContent } from './code-block-content'
import { CodeBlockCopy } from './code-block-copy'
import { CodeBlockHeader } from './code-block-header'

describe('CodeBlock SSR', () => {
  it('renders without a DOM', () => {
    expect(typeof window).toBe('undefined')

    const html = renderToString(
      <CodeBlock>
        <CodeBlockHeader>
          Terminal <CodeBlockCopy>Copy</CodeBlockCopy>
        </CodeBlockHeader>
        <CodeBlockContent code="pnpm add brickle" language="bash" />
      </CodeBlock>
    )

    expect(html).toContain('data-brickle="code-block"')
    expect(html).toContain('<figcaption data-brickle="code-block-header">')
    expect(html).toContain('data-language="bash"')
    expect(html).toContain('<span data-token="function">pnpm</span>')
  })
})
