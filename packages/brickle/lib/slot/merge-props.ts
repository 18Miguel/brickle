import { cn } from '@shared/cn'
import type { CSSProperties, Ref, RefCallback } from 'react'

type Props = Record<string, unknown>
type Handler = (...args: unknown[]) => unknown
type RefCleanup = () => void

const EVENT_HANDLER = /^on[A-Z]/

function isHandler(value: unknown): value is Handler {
  return typeof value === 'function'
}

function isStyle(value: unknown): value is CSSProperties {
  return typeof value === 'object' && value !== null
}

function isRef(value: unknown): value is Ref<unknown> {
  return (
    typeof value === 'function' ||
    (typeof value === 'object' && value !== null && 'current' in value)
  )
}

function setRef(ref: Ref<unknown>, value: unknown): RefCleanup | undefined {
  if (typeof ref === 'function') {
    const cleanup = ref(value)
    return typeof cleanup === 'function' ? cleanup : undefined
  }
  if (ref) ref.current = value
  return undefined
}

function composeRefs(...refs: Ref<unknown>[]): RefCallback<unknown> {
  return (node) => {
    const cleanups = refs.map((ref) => setRef(ref, node))
    return () => {
      cleanups.forEach((cleanup, index) => {
        const ref = refs[index]
        if (cleanup) cleanup()
        else if (ref !== undefined) setRef(ref, null)
      })
    }
  }
}

function mergeProps(slot: object, child: object): Props {
  const slotProps: Props = { ...slot }
  const childProps: Props = { ...child }
  const merged: Props = { ...slotProps }

  for (const [key, childValue] of Object.entries(childProps)) {
    const slotValue = slotProps[key]

    if (
      EVENT_HANDLER.test(key) &&
      isHandler(slotValue) &&
      isHandler(childValue)
    ) {
      merged[key] = (...args: unknown[]) => {
        childValue(...args)
        slotValue(...args)
      }
    } else if (key === 'className') {
      merged[key] = cn(
        typeof slotValue === 'string' ? slotValue : undefined,
        typeof childValue === 'string' ? childValue : undefined
      )
    } else if (key === 'style' && isStyle(slotValue) && isStyle(childValue)) {
      merged[key] = { ...slotValue, ...childValue }
    } else if (key === 'ref' && isRef(slotValue) && isRef(childValue)) {
      merged[key] = composeRefs(slotValue, childValue)
    }
  }

  return merged
}

export { mergeProps }
