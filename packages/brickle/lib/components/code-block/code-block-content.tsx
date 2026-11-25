import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'
import { Fragment } from 'react'

import { normalizeCode, tokenize } from './tokenize'

interface CodeBlockContentProps extends Omit<
  BrickleComponentProps<'pre'>,
  'children'
> {
  /** The code to show. One trailing line break is dropped. */
  code: string
  /**
   * The language of `code`. Tokens are marked for `ts`, `tsx`, `js`, `jsx`, `json`, `bash`, `sh`,
   * `css` and `html`; any other language is shown as plain text.
   */
  language?: string | undefined
  /** Line numbers to mark with `data-highlighted`, counted from 1. */
  highlightLines?: number[] | undefined
  /**
   * Wrap long lines instead of scrolling sideways.
   * @default false
   */
  wrap?: boolean | undefined
  /**
   * Print each line's number before it. The numbers are drawn by CSS, so they are never selected or copied.
   * @default false
   */
  lineNumbers?: boolean | undefined
}

/**
 * Preformatted code split into lines and tokens, so every part can be styled from CSS.
 * Long lines scroll sideways, and the block is a tab stop so keyboard users can scroll it.
 * Renders without JavaScript in the browser, so it works in Server Components.
 *
 * @styleHook data-language The `language` prop
 * @styleHook data-wrap Present when `wrap` is set
 * @styleHook data-line-numbers Present when `lineNumbers` is set
 * @styleHook data-line The line number, counted from 1
 * @styleHook data-highlighted Present on lines listed in `highlightLines`
 * @styleHook data-token "comment" | "string" | "keyword" | "number" | "literal" | "function" | "property" | "variable" | "tag" | "attribute"
 */
function CodeBlockContent({
  code,
  language,
  highlightLines,
  wrap,
  lineNumbers,
  className,
  style,
  ...props
}: CodeBlockContentProps) {
  const lines = tokenize(normalizeCode(code), language)
  const highlighted = new Set(highlightLines)
  const lineNumberWidth: Record<`--${string}`, string> = {
    '--brickle-line-number-width': `${String(lines.length).length}ch`
  }

  return (
    <pre
      data-brickle="code-block-content"
      data-language={language}
      data-wrap={wrap || undefined}
      data-line-numbers={lineNumbers || undefined}
      tabIndex={0}
      className={cn(
        'brickle:m-0 brickle:overflow-x-auto',
        'brickle:**:data-line:box-border brickle:**:data-line:inline-block brickle:**:data-line:min-w-full',
        'brickle:data-wrap:wrap-anywhere brickle:data-wrap:whitespace-pre-wrap',
        'brickle:data-line-numbers:**:data-line:before:content-[attr(data-line)]',
        'brickle:data-line-numbers:**:data-line:before:inline-block',
        'brickle:data-line-numbers:**:data-line:before:w-(--brickle-line-number-width)',
        'brickle:data-line-numbers:**:data-line:before:me-[2ch]',
        'brickle:data-line-numbers:**:data-line:before:text-end',
        'brickle:data-line-numbers:**:data-line:before:select-none',
        className
      )}
      style={lineNumbers ? { ...lineNumberWidth, ...style } : style}
      {...props}
    >
      <code>
        {lines.map((tokens, lineIndex) => (
          <Fragment key={lineIndex}>
            {lineIndex > 0 && '\n'}
            <span
              data-line={lineIndex + 1}
              data-highlighted={highlighted.has(lineIndex + 1) || undefined}
            >
              {tokens.map(({ kind, text }, tokenIndex) =>
                kind ? (
                  <span key={tokenIndex} data-token={kind}>
                    {text}
                  </span>
                ) : (
                  text
                )
              )}
            </span>
          </Fragment>
        ))}
      </code>
    </pre>
  )
}

export { CodeBlockContent, type CodeBlockContentProps }
