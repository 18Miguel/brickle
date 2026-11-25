import { cn } from 'cn'
import Link from 'next/link'
import type { ComponentProps } from 'react'

function H1({ className, children, ...props }: ComponentProps<'h1'>) {
  return (
    <h1
      className={cn(
        'mt-0 mb-2 text-4xl font-bold tracking-[-0.02em]',
        className
      )}
      {...props}
    >
      {children}
    </h1>
  )
}

function H2({ className, children, ...props }: ComponentProps<'h2'>) {
  return (
    <h2
      className={cn(
        'mt-12 mb-4 scroll-mt-20 text-2xl font-semibold',
        className
      )}
      {...props}
    >
      {children}
    </h2>
  )
}

function H3({ className, children, ...props }: ComponentProps<'h3'>) {
  return (
    <h3
      className={cn('mt-8 mb-3 scroll-mt-20 text-lg font-semibold', className)}
      {...props}
    >
      {children}
    </h3>
  )
}

function P({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      className={cn(
        'my-4 [h1+&]:text-lg [h1+&]:text-base-content/75',
        className
      )}
      {...props}
    />
  )
}

function Ul({ className, ...props }: ComponentProps<'ul'>) {
  return <ul className={cn('my-4 list-disc ps-6', className)} {...props} />
}

function Ol({ className, ...props }: ComponentProps<'ol'>) {
  return <ol className={cn('my-4 list-decimal ps-6', className)} {...props} />
}

function Li({ className, ...props }: ComponentProps<'li'>) {
  return <li className={cn('[&+&]:mt-1', className)} {...props} />
}

function A({ href = '', className, children }: ComponentProps<'a'>) {
  const linkClassName = cn(
    'text-primary underline underline-offset-3',
    className
  )
  return href.startsWith('/') ? (
    <Link href={href} className={linkClassName}>
      {children}
    </Link>
  ) : (
    <a href={href} className={linkClassName}>
      {children}
    </a>
  )
}

function Code({ className, ...props }: ComponentProps<'code'>) {
  return (
    <code
      className={cn(
        'rounded-md bg-base-200 px-1.5 py-0.5 font-mono text-[0.875em]',
        className
      )}
      {...props}
    />
  )
}

function Blockquote({ className, ...props }: ComponentProps<'blockquote'>) {
  return (
    <blockquote
      className={cn(
        'mx-0 border-s-3 border-primary ps-4 text-base-content/80',
        className
      )}
      {...props}
    />
  )
}

export { A, Blockquote, Code, H1, H2, H3, Li, Ol, P, Ul }
