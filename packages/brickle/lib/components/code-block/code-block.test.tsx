import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { CodeBlock } from './code-block'
import { CodeBlockContent } from './code-block-content'
import { CodeBlockCopy } from './code-block-copy'
import { CodeBlockHeader } from './code-block-header'

function tokens(container: HTMLElement, kind: string) {
  return [...container.querySelectorAll(`[data-token="${kind}"]`)].map(
    (element) => element.textContent
  )
}

describe('CodeBlockContent', () => {
  it('keeps the code text exactly, minus one trailing line break', () => {
    const code = "const brick = 'red'\n\nexport { brick }\n"
    const { container } = render(<CodeBlockContent code={code} language="ts" />)

    expect(container.querySelector('code')?.textContent).toBe(
      "const brick = 'red'\n\nexport { brick }"
    )
  })

  it('numbers every line and marks highlighted lines', () => {
    const { container } = render(
      <CodeBlockContent code={'one\ntwo\nthree'} highlightLines={[2]} />
    )
    const lines = container.querySelectorAll('[data-line]')

    expect([...lines].map((line) => line.getAttribute('data-line'))).toEqual([
      '1',
      '2',
      '3'
    ])
    expect(lines[1]).toHaveAttribute('data-highlighted')
    expect(lines[0]).not.toHaveAttribute('data-highlighted')
  })

  it('marks TypeScript tokens', () => {
    const { container } = render(
      <CodeBlockContent
        code={"// lay it\nconst count = layBrick('red', 3, true)"}
        language="ts"
      />
    )

    expect(tokens(container, 'comment')).toEqual(['// lay it'])
    expect(tokens(container, 'keyword')).toEqual(['const'])
    expect(tokens(container, 'function')).toEqual(['layBrick'])
    expect(tokens(container, 'string')).toEqual(["'red'"])
    expect(tokens(container, 'number')).toEqual(['3'])
    expect(tokens(container, 'literal')).toEqual(['true'])
  })

  it('marks JSX tags and attributes in tsx', () => {
    const { container } = render(
      <CodeBlockContent
        code={'<Drawer side="left">Hi</Drawer>'}
        language="tsx"
      />
    )

    expect(tokens(container, 'tag')).toEqual(['Drawer', 'Drawer'])
    expect(tokens(container, 'attribute')).toEqual(['side'])
    expect(tokens(container, 'string')).toEqual(['"left"'])
  })

  it('marks css properties, variables and attribute selectors', () => {
    const { container } = render(
      <CodeBlockContent
        code={'[data-side="left"] {\n  color: var(--brick);\n}'}
        language="css"
      />
    )

    expect(tokens(container, 'attribute')).toEqual(['[data-side="left"]'])
    expect(tokens(container, 'property')).toEqual(['color'])
    expect(tokens(container, 'function')).toEqual(['var'])
    expect(tokens(container, 'variable')).toEqual(['--brick'])
  })

  it('shows unknown languages as plain text', () => {
    const { container } = render(
      <CodeBlockContent code="const brick = 1" language="cobol" />
    )

    expect(container.querySelector('[data-token]')).toBeNull()
    expect(container.querySelector('pre')).toHaveAttribute(
      'data-language',
      'cobol'
    )
  })

  it('forwards props to the native pre', () => {
    const { container } = render(
      <CodeBlockContent code="brick" aria-label="Example" tabIndex={-1} />
    )
    const pre = container.querySelector('pre')

    expect(pre).toHaveAttribute('data-brickle', 'code-block-content')
    expect(pre).toHaveAttribute('aria-label', 'Example')
    expect(pre).toHaveAttribute('tabindex', '-1')
  })

  it('is a tab stop so keyboard users can scroll it', async () => {
    const user = userEvent.setup()
    const { container } = render(<CodeBlockContent code="brick" />)

    await user.tab()

    expect(container.querySelector('pre')).toHaveFocus()
  })

  it('marks wrapped content', () => {
    const { container, rerender } = render(<CodeBlockContent code="brick" />)
    expect(container.querySelector('pre')).not.toHaveAttribute('data-wrap')

    rerender(<CodeBlockContent code="brick" wrap />)
    expect(container.querySelector('pre')).toHaveAttribute('data-wrap')
  })

  it('marks line numbers and sizes them to the longest number', () => {
    const code = Array.from({ length: 12 }, (_, index) => `line ${index}`)
    const { container, rerender } = render(
      <CodeBlockContent code={code.join('\n')} />
    )
    expect(container.querySelector('pre')).not.toHaveAttribute(
      'data-line-numbers'
    )

    rerender(
      <CodeBlockContent
        code={code.join('\n')}
        lineNumbers
        style={{ color: 'red' }}
      />
    )
    const pre = container.querySelector('pre')
    expect(pre).toHaveAttribute('data-line-numbers')
    expect(pre?.style.getPropertyValue('--brickle-line-number-width')).toBe(
      '2ch'
    )
    expect(pre).toHaveStyle({ color: 'rgb(255, 0, 0)' })
  })
})

describe('CodeBlock', () => {
  it('is a figure captioned by its header', () => {
    render(
      <CodeBlock>
        <CodeBlockHeader>brick.ts</CodeBlockHeader>
        <CodeBlockContent code="const brick = 1" language="ts" />
      </CodeBlock>
    )

    const figure = screen.getByRole('figure')

    expect(figure).toHaveAttribute('data-brickle', 'code-block')
    expect(figure.querySelector(':scope > figcaption')).toHaveTextContent(
      'brick.ts'
    )
  })
})

describe('CodeBlockCopy', () => {
  it('copies the content of its code block when it has no value', async () => {
    const user = userEvent.setup()

    render(
      <CodeBlock>
        <CodeBlockHeader>
          brick.ts <CodeBlockCopy>Copy</CodeBlockCopy>
        </CodeBlockHeader>
        <CodeBlockContent code={'const brick = 1\n'} language="ts" />
      </CodeBlock>
    )

    await user.click(screen.getByRole('button', { name: 'Copy' }))

    await expect(navigator.clipboard.readText()).resolves.toBe(
      'const brick = 1'
    )
  })

  it('announces a successful copy', async () => {
    const user = userEvent.setup()

    render(
      <CodeBlockCopy value="brick" copiedLabel="Copied to clipboard">
        Copy
      </CodeBlockCopy>
    )

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    await user.click(screen.getByRole('button', { name: 'Copy' }))

    expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard')
  })

  it('copies its value and marks itself as copied for a moment', async () => {
    const user = userEvent.setup()
    vi.useFakeTimers({ shouldAdvanceTime: true })

    render(<CodeBlockCopy value="npm install brickle">Copy</CodeBlockCopy>)
    const button = screen.getByRole('button', { name: 'Copy' })

    await user.click(button)

    await expect(navigator.clipboard.readText()).resolves.toBe(
      'npm install brickle'
    )
    expect(button).toHaveAttribute('data-copied')
    expect(button).toHaveAttribute('type', 'button')

    vi.advanceTimersByTime(1500)
    await vi.waitFor(() => expect(button).not.toHaveAttribute('data-copied'))
    vi.useRealTimers()
  })

  it('stays unmarked when the browser refuses to copy', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
      new DOMException('Write permission denied.', 'NotAllowedError')
    )

    render(<CodeBlockCopy value="npm install brickle">Copy</CodeBlockCopy>)
    const button = screen.getByRole('button', { name: 'Copy' })

    await user.click(button)

    expect(button).not.toHaveAttribute('data-copied')
  })

  it('does not copy when onClick prevents the default', async () => {
    const user = userEvent.setup()

    render(
      <CodeBlockCopy
        value="npm install brickle"
        onClick={(event) => event.preventDefault()}
      >
        Copy
      </CodeBlockCopy>
    )
    const button = screen.getByRole('button', { name: 'Copy' })

    await user.click(button)

    expect(button).not.toHaveAttribute('data-copied')
  })
})
