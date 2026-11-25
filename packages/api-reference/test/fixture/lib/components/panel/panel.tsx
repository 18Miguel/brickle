import type { ComponentProps } from 'react'

import type { AsChildProps, ElementProps } from '../../../shared/types'

interface PanelOwnProps {
  /** The accessible name of the panel. */
  label: string
  /**
   * The edge the panel sits against.
   * @default "start"
   */
  side?: 'start' | 'end' | null | undefined
  /**
   * Whether the panel can be dismissed.
   * @internal
   */
  dismissible?: boolean
}

type PanelProps = ElementProps<'section'> & PanelOwnProps

/**
 * A region of related content.
 *
 * @styleHook data-side "start" | "end"
 * @styleHook hidden Present while the panel is collapsed
 */
function PanelRoot({ label, side = 'start', ...props }: PanelProps) {
  return <section aria-label={label} data-side={side} {...props} />
}

type PanelToggleProps = AsChildProps<'button'> & {
  /**
   * The native button type.
   * @default "button"
   */
  type?: AsChildProps<'button'>['type']
}

/** A button that collapses or expands its Panel. */
function PanelToggle({
  asChild: _asChild,
  type = 'button',
  ...props
}: PanelToggleProps) {
  return <button type={type} {...props} />
}

type PanelBodyProps = Pick<ComponentProps<'div'>, 'id'>

/** The content of a Panel. */
function PanelBody(props: PanelBodyProps) {
  return <div {...props} />
}

export { PanelBody, PanelRoot as Panel, PanelToggle }
