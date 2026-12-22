import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopy,
  CodeBlockHeader
} from '@brickle/react/code-block'
import { cn } from 'cn'

import '@brickle/react/code-block/themes/brickle.css'

interface CodeFigureProps {
  code: string
  language?: string
  title?: string
  highlightLines?: number[]
  className?: string
}

function CodeFigure({
  code,
  language = 'tsx',
  title,
  highlightLines,
  className
}: CodeFigureProps) {
  return (
    <CodeBlock
      className={cn(
        'group relative my-6 overflow-hidden rounded-xl border border-base-300 bg-base-200/60',
        className
      )}
    >
      {title && (
        <CodeBlockHeader className="border-b border-base-300 px-4 py-2 font-mono text-xs opacity-70">
          {title}
        </CodeBlockHeader>
      )}
      <CodeBlockContent
        code={code}
        language={language}
        highlightLines={highlightLines}
        className="py-4 font-mono text-sm leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2"
      />
      <CodeBlockCopy
        aria-label="Copy code"
        className="group/copy absolute top-2 right-2 grid size-8 place-items-center rounded-md border border-base-300 bg-base-100 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-copied:opacity-100"
      >
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="col-start-1 row-start-1 size-4 fill-none stroke-current stroke-[1.4] transition group-data-copied/copy:scale-50 group-data-copied/copy:opacity-0"
        >
          <rect x="5.5" y="5.5" width="8.5" height="8.5" rx="2" />
          <path d="M10.5 3.75v-.25A1.5 1.5 0 0 0 9 2H3.5A1.5 1.5 0 0 0 2 3.5V9a1.5 1.5 0 0 0 1.5 1.5h.25" />
        </svg>
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="col-start-1 row-start-1 size-4 scale-50 fill-none stroke-current stroke-[1.7] opacity-0 transition group-data-copied/copy:scale-100 group-data-copied/copy:opacity-100"
        >
          <path d="M3.5 8.4 6.6 11.3 12.5 4.9" />
        </svg>
      </CodeBlockCopy>
    </CodeBlock>
  )
}

export { CodeFigure, type CodeFigureProps }
