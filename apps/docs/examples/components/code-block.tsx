import '@brickle/react/code-block/themes/github.css'
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopy,
  CodeBlockHeader
} from '@brickle/react/code-block'
import { cn } from 'cn'

import { BaseButton } from './button'

const code = `function layBrick(color: string) {
  // One at a time
  return { color, mortar: true }
}`

function Demo() {
  return (
    <CodeBlock
      className={cn(
        'w-full max-w-md overflow-hidden rounded-xl border text-sm',
        'border-zinc-200 bg-white text-zinc-900',
        'dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100'
      )}
    >
      <CodeBlockHeader
        className={cn(
          'flex items-center justify-between py-1.5 pr-2 pl-4 font-mono text-xs',
          'border-b border-zinc-200 text-zinc-500 dark:border-zinc-800'
        )}
      >
        brick.ts
        <CodeBlockCopy asChild>
          <BaseButton
            className={cn(
              'rounded-md px-2 py-1 text-xs',
              'data-copied:bg-emerald-600 data-copied:enabled:hover:bg-emerald-600',
              'dark:data-copied:bg-emerald-400 dark:data-copied:enabled:hover:bg-emerald-400'
            )}
          >
            Copy
          </BaseButton>
        </CodeBlockCopy>
      </CodeBlockHeader>
      <CodeBlockContent
        code={code}
        language="ts"
        highlightLines={[2]}
        lineNumbers
        className={cn(
          'py-4 font-mono',
          '**:data-line:before:text-zinc-400 dark:**:data-line:before:text-zinc-600'
        )}
      />
    </CodeBlock>
  )
}

export default Demo
