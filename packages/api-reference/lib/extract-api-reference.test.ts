import { fileURLToPath } from 'node:url'

import { beforeAll, describe, expect, it } from 'vitest'

import type { ApiReference, ComponentReference } from './api-reference.ts'
import { extractApiReference } from './extract-api-reference.ts'

const FIXTURE_ROOT = fileURLToPath(new URL('../test/fixture', import.meta.url))

let reference: ApiReference

beforeAll(() => {
  reference = extractApiReference(FIXTURE_ROOT)
}, 60_000)

function component(entry: string, name: string): ComponentReference {
  const found = reference[entry]?.components.find(
    (candidate) => candidate.name === name
  )
  if (!found) throw new Error(`${name} not found in ${entry}`)
  return found
}

function prop(found: ComponentReference, name: string) {
  return found.props.find((candidate) => candidate.name === name)
}

describe('extractApiReference', () => {
  it('lists every export with a source condition, with its import path', () => {
    expect(Object.keys(reference).sort()).toEqual(['panel', 'use-toggle'])
    expect(reference['panel']?.importPath).toBe('fixture/panel')
  })

  it('uses public export names, not internal module names', () => {
    const names = reference['panel']?.components.map(({ name }) => name)

    expect(names).toEqual(['Panel', 'PanelBody', 'PanelToggle'])
  })

  it('documents a union prop with its default and without nullish members', () => {
    const side = prop(component('panel', 'Panel'), 'side')

    expect(side?.default).toBe('"start"')
    expect(side?.required).toBe(false)
    expect(side?.type).toContain('"start"')
    expect(side?.type).toContain('"end"')
    expect(side?.type).not.toMatch(/null|undefined/)
  })

  it('prefers the @default tag over the destructured default', () => {
    expect(prop(component('panel', 'PanelToggle'), 'type')?.default).toBe(
      '"button"'
    )
  })

  it('marks props without a question mark as required', () => {
    expect(prop(component('panel', 'Panel'), 'label')?.required).toBe(true)
  })

  it('skips internal, undocumented and inherited props', () => {
    const panel = component('panel', 'Panel')

    expect(prop(panel, 'dismissible')).toBeUndefined()
    expect(prop(panel, 'className')).toBeUndefined()
    expect(prop(panel, 'data-fixture')).toBeUndefined()
  })

  it("documents props from the package's own helper types and their arguments", () => {
    expect(prop(component('panel', 'PanelToggle'), 'asChild')).toEqual({
      name: 'asChild',
      type: 'boolean',
      required: false,
      description: 'Render the child element instead of the default element.',
      default: 'false'
    })
  })

  it('names the native element from a props type given a tag name', () => {
    expect(component('panel', 'Panel').nativeElement).toBe('section')
    expect(component('panel', 'PanelToggle').nativeElement).toBe('button')
  })

  it('ignores string literals that are not tag names, such as picked keys', () => {
    expect(component('panel', 'PanelBody').nativeElement).toBe('div')
  })

  it('reads styling hooks, separating native attributes from data attributes', () => {
    expect(component('panel', 'Panel').styleHooks).toEqual([
      { attribute: '[data-side]', values: '"start" | "end"', native: false },
      {
        attribute: '[hidden]',
        values: 'Present while the panel is collapsed',
        native: true
      }
    ])
  })

  it('documents hooks with their parameters and return value', () => {
    const [useToggle] = reference['use-toggle']?.hooks ?? []

    expect(useToggle).toEqual({
      name: 'useToggle',
      description: 'Tracks an on or off value.',
      parameters: [
        {
          name: 'initialValue',
          type: 'boolean',
          default: 'false',
          required: false,
          description: 'The value before the first toggle.'
        }
      ],
      returns: { type: 'boolean', description: '`true` while on.' }
    })
  })

  it('lists components and hooks under their own entry points', () => {
    expect(reference['panel']?.hooks).toEqual([])
    expect(reference['use-toggle']?.components).toEqual([])
  })

  it('gives every public component and hook a description', () => {
    for (const { components, hooks } of Object.values(reference))
      for (const { name, description } of [...components, ...hooks])
        expect(description, name).not.toBe('')
  })
})
