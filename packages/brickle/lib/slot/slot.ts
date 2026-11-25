import {
  cloneElement,
  isValidElement,
  type HTMLAttributes,
  type ReactNode,
  Children,
  type ReactElement,
  type Ref
} from 'react'

import { mergeProps } from './merge-props'

interface SlottableProps {
  /** The element that receives the Slot's props. Its own children are kept in place. */
  children?: ReactNode
}

/** Marks which child of a Slot receives its props, so other elements can sit around it. */
function Slottable({ children }: SlottableProps) {
  return children
}

function isSlottable(child: ReactNode): child is ReactElement<SlottableProps> {
  return isValidElement(child) && child.type === Slottable
}

interface SlotChildProps<Type extends Element> extends SlotProps<Type> {
  children?: ReactNode
}

interface SlotProps<Type extends Element> extends HTMLAttributes<Type> {
  ref?: Ref<Type> | undefined
}

/**
 * Merges its props into its single child element instead of rendering an element of its own.
 * Class names are joined, styles merged, both event handlers run (the child's first) and both refs are set.
 * For any other prop the Slot's value wins. Powers the `asChild` prop across Brickle.
 */
function Slot<Type extends Element = HTMLElement>({
  children,
  ...props
}: SlotProps<Type>) {
  const childArray = Children.toArray(children)

  if (childArray.length === 0)
    throw new Error(
      'No children were provided to <Slot> component. \n' +
        'Slot expects a single child element or a <Slottable>.'
    )

  const slottables = childArray.filter(isSlottable)

  if (slottables.length > 1)
    throw new Error(
      'Multiple <Slottable> components detected inside <Slot> component. \n' +
        'Only one <Slottable> is supported per Slot.'
    )

  const slottableIndex = childArray.findIndex(isSlottable)

  // No Slottable → behave like normal Slot
  if (slottableIndex === -1) {
    if (childArray.length > 1)
      throw new Error('<Slot> Multiple children provided without <Slottable>.')

    const onlyChild = childArray[0]

    if (!isValidElement<SlotChildProps<Type>>(onlyChild))
      throw new Error('<Slot> Expected a valid React element as its child.')

    return cloneElement(onlyChild, mergeProps(props, onlyChild.props))
  }

  const slottable = childArray[slottableIndex]

  if (!isSlottable(slottable)) throw new Error('Invalid <Slottable> child.')

  const slottedChild = slottable.props.children

  if (!isValidElement<SlotChildProps<Type>>(slottedChild))
    throw new Error('<Slottable> Expected a valid React element as its child.')

  // Replace Slottable with the slotted child's original children
  const newChildren = childArray.map((child, index) => {
    if (index === slottableIndex) return slottedChild.props.children
    return child
  })

  return cloneElement(slottedChild, {
    ...mergeProps(props, slottedChild.props),
    children: newChildren
  })
}

export { Slot, type SlotProps, Slottable, type SlottableProps }
