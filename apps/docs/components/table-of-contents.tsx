import { cn } from 'cn'
import type { ReactNode } from 'react'

function TableOfContents({ children }: { children?: ReactNode }) {
  return (
    <nav
      aria-label="On this page"
      data-toc=""
      className="absolute inset-y-0 end-0 hidden w-52 text-sm leading-normal xl:block"
    >
      <div className="sticky top-24">
        <p className="mt-0 mb-2 text-xs font-semibold tracking-wide uppercase opacity-60">
          On this page
        </p>
        <ul className="m-0 list-none space-y-1.5 p-0">{children}</ul>
      </div>
    </nav>
  )
}

interface TableOfContentsLinkProps {
  href: string
  depth: string
  children?: ReactNode
}

function TableOfContentsLink({
  href,
  depth,
  children
}: TableOfContentsLinkProps) {
  return (
    <li className={cn(depth === '3' && 'ps-3')}>
      <a
        href={href}
        className="text-inherit no-underline opacity-70 hover:opacity-100"
      >
        {children}
      </a>
    </li>
  )
}

export { TableOfContents, TableOfContentsLink }
