'use client'

import { Button } from '@lib/components/button'
import { Slot } from '@lib/slot/slot'
import { cn } from '@shared/cn'
import type { BrickleAsChildProps } from '@shared/types'
import { type MouseEvent, type ReactNode, useRef, useState } from 'react'

const COPIED_DURATION_MILLISECONDS = 1500

type CodeBlockCopyProps = BrickleAsChildProps<'button'> & {
  /**
   * The text written to the clipboard. Defaults to the text of the `CodeBlockContent` in the
   * same `CodeBlock`.
   */
  value?: string | undefined
  /**
   * Announced to screen readers after a successful copy.
   * @default "Copied"
   */
  copiedLabel?: string | undefined
}

function getCodeBlockText(button: HTMLElement) {
  return button
    .closest('[data-brickle="code-block"]')
    ?.querySelector('[data-brickle="code-block-content"]')?.textContent
}

/**
 * A button that copies code to the clipboard and announces it to screen readers.
 *
 * @styleHook data-copied Present for a moment after a successful copy
 */
function CodeBlockCopy(props: CodeBlockCopyProps): ReactNode
function CodeBlockCopy({
  asChild,
  value,
  copiedLabel = 'Copied',
  onClick,
  className,
  ...props
}: Omit<CodeBlockCopyProps, 'ref'>) {
  const [copied, setCopied] = useState<boolean>(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const Element = asChild ? Slot : Button

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return

    const text = value ?? getCodeBlockText(event.currentTarget)
    if (text == null) return

    const succeeded = await navigator.clipboard.writeText(text).then(
      () => true,
      () => false
    )
    if (!succeeded) return

    clearTimeout(timeoutRef.current)
    setCopied(true)
    timeoutRef.current = setTimeout(
      () => setCopied(false),
      COPIED_DURATION_MILLISECONDS
    )
  }

  return (
    <>
      <Element
        data-brickle="code-block-copy"
        data-copied={copied || undefined}
        type="button"
        onClick={handleClick}
        className={cn('brickle:cursor-pointer', className)}
        {...props}
      />
      <output className="brickle:sr-only">{copied ? copiedLabel : ''}</output>
    </>
  )
}

export { CodeBlockCopy, type CodeBlockCopyProps }
