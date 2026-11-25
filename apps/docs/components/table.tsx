import type { ReactNode } from 'react'

import { InlineMarkdown } from './inline-markdown'

interface TableProps {
  headings: string[]
  rows?: string[][]
  children?: ReactNode
}

function Table({ headings, rows, children }: TableProps) {
  return (
    <div className="my-6 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-base-content/60">
          <tr>
            {headings.map((heading) => (
              <th key={heading} className="px-4 py-2 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_td]:border-t [&_td]:border-base-300 [&_td]:px-4 [&_td]:py-2 [&_td]:align-top">
          {rows
            ? rows.map((row) => (
                <tr key={row.join()}>
                  {row.map((cell, index) => (
                    <td key={index}>
                      <InlineMarkdown text={cell} />
                    </td>
                  ))}
                </tr>
              ))
            : children}
        </tbody>
      </table>
    </div>
  )
}

export { Table, type TableProps }
