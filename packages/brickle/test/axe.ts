import axe from 'axe-core'
import { expect } from 'vitest'

const TAGS = [
  'wcag2a',
  'wcag2aa',
  'wcag2aaa',
  'wcag21a',
  'wcag21aa',
  'wcag22aa',
  'best-practice'
]

const RULES_THAT_NEED_RENDERING = [
  'color-contrast',
  'color-contrast-enhanced',
  'label-content-name-mismatch',
  'target-size'
]

const RULES_FOR_WHOLE_PAGES = ['region', 'page-has-heading-one']

const options: axe.RunOptions = {
  runOnly: { type: 'tag', values: TAGS },
  rules: Object.fromEntries(
    [...RULES_THAT_NEED_RENDERING, ...RULES_FOR_WHOLE_PAGES].map((rule) => [
      rule,
      { enabled: false }
    ])
  ),
  resultTypes: ['violations', 'incomplete']
}

if (
  typeof document !== 'undefined' &&
  typeof document.elementFromPoint !== 'function'
) {
  document.elementFromPoint = () => null
}

function hasRuleError(result: axe.Result) {
  return result.nodes.some((node) =>
    [...node.any, ...node.all, ...node.none].some(
      (check) => check.id === 'error-occurred'
    )
  )
}

async function audit(element: Element) {
  const { violations, incomplete } = await axe.run(element, options)
  return { violations, errors: incomplete.filter(hasRuleError) }
}

function describeResults(title: string, results: axe.Result[]) {
  return results
    .map(
      (result) =>
        `${title} ${result.id}: ${result.help}\n` +
        result.nodes.map((node) => `  ${node.html}`).join('\n')
    )
    .join('\n\n')
}

expect.extend({
  async toHaveNoViolations(received: Element) {
    const { violations, errors } = await audit(received)
    const pass = violations.length === 0 && errors.length === 0

    return {
      pass,
      message: () =>
        pass
          ? 'Expected axe violations, found none'
          : [
              describeResults('Violation', violations),
              describeResults('Rule failed to run', errors)
            ]
              .filter(Boolean)
              .join('\n\n')
    }
  }
})

async function getViolationIds(element: Element) {
  const { violations } = await audit(element)
  return violations.map((violation) => violation.id)
}

declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface Matchers<
    R extends void | Promise<void> = void | Promise<void>,
    T = unknown
  > {
    toHaveNoViolations(): Promise<void>
  }
}

export { getViolationIds }
