import type { ComponentPropsWithRef, JSX } from 'react'

type Simplify<Type> = { [Key in keyof Type]: Type[Key] } & {}

type Watermark = { 'data-fixture'?: string }

type ElementProps<Tag extends keyof JSX.IntrinsicElements> =
  ComponentPropsWithRef<Tag> & Watermark

type AsChildProps<Tag extends keyof JSX.IntrinsicElements> = Omit<
  ComponentPropsWithRef<Tag>,
  'ref'
> &
  Watermark &
  Simplify<{
    /**
     * Render the child element instead of the default element.
     * @default false
     */
    asChild?: boolean
  }>

export type { AsChildProps, ElementProps }
