import { cn } from '@shared/cn'
import type { BrickleComponentProps } from '@shared/types'

type CodeBlockProps = BrickleComponentProps<'figure'>

/**
 * A figure that holds a code block's parts: an optional `CodeBlockHeader`, the `CodeBlockContent`
 * and any `CodeBlockCopy`. Works in Server Components.
 */
function CodeBlock({ className, ...props }: CodeBlockProps) {
  return (
    <figure
      data-brickle="code-block"
      className={cn('brickle:m-0', className)}
      {...props}
    />
  )
}

export { CodeBlock, type CodeBlockProps }
