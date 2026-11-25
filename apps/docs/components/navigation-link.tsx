'use client'

import { cn } from 'cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps } from 'react'

function NavigationLink({
  href,
  className,
  ...props
}: ComponentProps<typeof Link> & { href: string }) {
  const isCurrent = usePathname() === href

  return (
    <Link
      href={href}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={(event) => event.currentTarget.closest('dialog')?.close()}
      className={cn(
        isCurrent && 'bg-base-200 font-medium text-primary',
        className
      )}
      {...props}
    />
  )
}

export { NavigationLink }
