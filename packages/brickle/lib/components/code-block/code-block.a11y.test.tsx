import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { CodeBlock } from './code-block'
import { CodeBlockContent } from './code-block-content'
import { CodeBlockCopy } from './code-block-copy'
import { CodeBlockHeader } from './code-block-header'

const CODE = "const brick = 'red'\nexport { brick }"

function renderCodeBlock() {
  return render(
    <CodeBlock>
      <CodeBlockHeader>
        brick.ts <CodeBlockCopy>Copy</CodeBlockCopy>
      </CodeBlockHeader>
      <CodeBlockContent
        code={CODE}
        language="ts"
        highlightLines={[1]}
        lineNumbers
      />
    </CodeBlock>
  )
}

describe('CodeBlock accessibility', () => {
  it('has no axe violations', async () => {
    const { container } = renderCodeBlock()

    await expect(container).toHaveNoViolations()
  })

  it('has no axe violations after a copy', async () => {
    const user = userEvent.setup()
    const { container } = renderCodeBlock()

    await user.click(screen.getByRole('button', { name: 'Copy' }))

    await expect(container).toHaveNoViolations()
  })

  it('keeps line numbers out of the text read and copied', () => {
    const { container } = renderCodeBlock()

    expect(container.querySelector('code')).toHaveTextContent(
      "const brick = 'red' export { brick }",
      { normalizeWhitespace: true }
    )
  })

  it('lets keyboard users reach the code to scroll it', async () => {
    const user = userEvent.setup()
    const { container } = renderCodeBlock()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus()

    await user.tab()
    expect(container.querySelector('pre')).toHaveFocus()
  })

  it('copies with the keyboard and announces it politely', async () => {
    const user = userEvent.setup()
    renderCodeBlock()
    const status = screen.getByRole('status')

    expect(status).toBeEmptyDOMElement()

    await user.tab()
    await user.keyboard('{Enter}')

    expect(status).toHaveTextContent('Copied')
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus()
  })
})
