import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import type { ExampleName } from '@/examples/registry'

import { CodeFigure } from './code-figure'

function Example({ name }: { name: ExampleName }) {
  const source = readFileSync(
    join(process.cwd(), 'examples', `${name}.tsx`),
    'utf8'
  )

  const src = `/examples/${name}`

  return (
    <div className="relative my-6">
      <a
        href={src}
        target="_blank"
        rel="noopener"
        aria-label="Open example in a new tab"
        title="Open in a new tab"
        className="absolute top-2 right-2 grid size-8 place-items-center rounded-md border border-base-300 bg-base-100 opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100"
      >
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="size-4 fill-none stroke-current stroke-[1.4]"
        >
          <path d="M9.5 2.5H13.5V6.5" />
          <path d="M13.5 2.5 7.5 8.5" />
          <path d="M11.5 9.5V12A1.5 1.5 0 0 1 10 13.5H4A1.5 1.5 0 0 1 2.5 12V6A1.5 1.5 0 0 1 4 4.5H6.5" />
        </svg>
      </a>
      <iframe
        src={src}
        title={`Example: ${name}`}
        loading="lazy"
        allow="clipboard-write"
        className="block h-96 w-full rounded-t-xl border border-b-0 border-base-300 bg-[radial-gradient(var(--base-300)_1px,transparent_1px)] bg-size-[16px_16px] sm:h-72"
      />
      <CodeFigure code={source} className="my-0 rounded-t-none" />
    </div>
  )
}

export { Example }
