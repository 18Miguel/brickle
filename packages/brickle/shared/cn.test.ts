import { describe, expect, it } from 'vitest'

import { cn } from './cn'

describe('cn', () => {
  it('lets an unprefixed class override a brickle-prefixed one', () => {
    expect(cn('brickle:p-0', 'p-2')).toBe('p-2')
  })

  it('keeps a brickle-prefixed class when nothing overrides it', () => {
    expect(cn('brickle:p-0', 'm-2')).toBe('brickle:p-0 m-2')
  })

  it('merges brickle-prefixed classes with each other', () => {
    expect(cn('brickle:p-0 brickle:p-2')).toBe('brickle:p-2')
  })

  it('merges unprefixed classes with each other', () => {
    expect(cn('p-0', 'p-2')).toBe('p-2')
  })

  it('overrides only within the same variant', () => {
    expect(
      cn('brickle:data-wrap:whitespace-pre-wrap', 'data-wrap:whitespace-normal')
    ).toBe('data-wrap:whitespace-normal')
    expect(
      cn('brickle:data-wrap:whitespace-pre-wrap', 'whitespace-normal')
    ).toBe('brickle:data-wrap:whitespace-pre-wrap whitespace-normal')
  })

  it('keeps the consumer class when both are the same utility', () => {
    expect(cn('brickle:m-0', 'm-0')).toBe('m-0')
  })

  it('lets a later brickle-prefixed class override an unprefixed one', () => {
    expect(cn('p-2', 'brickle:p-0')).toBe('brickle:p-0')
  })

  it('keeps non-Tailwind classes and joins conditional inputs', () => {
    expect(cn('brickle:p-0', false, 'custom', { 'p-4': true })).toBe(
      'custom p-4'
    )
  })
})
