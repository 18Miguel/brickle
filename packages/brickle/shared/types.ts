import type {
  ComponentProps,
  ComponentPropsWithRef,
  ElementType,
  JSX,
  Ref
} from 'react'

type Prettify<Type> = { [Key in keyof Type]: Type[Key] } & {}

type BrickleDataset = { 'data-brickle'?: string }

type BrickleComponentProps<Type extends ElementType> = ComponentProps<Type> &
  BrickleDataset

type BrickleComponentPropsWithRef<Type extends ElementType> =
  ComponentPropsWithRef<Type> & BrickleDataset

type BrickleAsChildProps<Tag extends keyof JSX.IntrinsicElements> = Omit<
  BrickleComponentProps<Tag>,
  'ref'
> &
  Prettify<
    {
      /**
       * Render the child element instead of the default element, merging these props into it.
       * @default false
       */
      asChild?: boolean
    } & (
      | { asChild?: false; ref?: BrickleComponentProps<Tag>['ref'] }
      | { asChild: true; ref?: Ref<HTMLElement> }
    )
  >

export type {
  BrickleAsChildProps,
  BrickleComponentProps,
  BrickleComponentPropsWithRef,
  BrickleDataset,
  Prettify
}

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ButtonHTMLAttributes<T> {
    command?:
      | 'show-modal'
      | 'close'
      | 'request-close'
      | 'show-popover'
      | 'hide-popover'
      | 'toggle-popover'
      | `--${string}`
    commandfor?: string
  }
}
