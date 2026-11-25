import type {
  ApiReference as ApiReferenceData,
  ComponentReference,
  HookReference
} from '@brickle/api-reference'

import referenceJson from '@/.generated/api-reference.json'

import { InlineMarkdown } from './inline-markdown'
import { Code, H3, P } from './prose'
import { Table } from './table'

const reference = referenceJson as ApiReferenceData

function ComponentApi({ component }: { component: ComponentReference }) {
  return (
    <section>
      <H3 id={`api-${component.name.toLowerCase()}`} className="font-mono">
        {component.name}
      </H3>
      <P>
        <InlineMarkdown text={component.description} />
      </P>

      {component.props.length > 0 && (
        <Table headings={['Prop', 'Type', 'Default', 'Description']}>
          {component.props.map((prop) => (
            <tr key={prop.name}>
              <td className="font-mono whitespace-nowrap">
                {prop.name}
                {prop.required && (
                  <span className="text-error" title="Required">
                    *
                  </span>
                )}
              </td>
              <td>
                <Code>{prop.type}</Code>
              </td>
              <td>{prop.default ? <Code>{prop.default}</Code> : '—'}</td>
              <td>
                <InlineMarkdown text={prop.description} />
              </td>
            </tr>
          ))}
        </Table>
      )}

      {component.nativeElement && (
        <P className="text-sm opacity-80">
          Also accepts every <Code>{`<${component.nativeElement}>`}</Code>{' '}
          attribute.
        </P>
      )}

      {component.styleHooks.length > 0 && (
        <Table headings={['Data attribute', 'Values']}>
          {component.styleHooks.map((hook) => (
            <tr key={hook.attribute}>
              <td className="font-mono whitespace-nowrap">
                {hook.attribute}
                {hook.native && (
                  <span className="ml-2 rounded bg-base-300 px-1.5 py-0.5 font-sans text-xs">
                    native
                  </span>
                )}
              </td>
              <td>
                <InlineMarkdown text={hook.values} />
              </td>
            </tr>
          ))}
        </Table>
      )}
    </section>
  )
}

function HookApi({ hook }: { hook: HookReference }) {
  return (
    <section>
      <H3 id={`api-${hook.name.toLowerCase()}`} className="font-mono">
        {hook.name}
      </H3>
      <P>
        <InlineMarkdown text={hook.description} />
      </P>

      {hook.parameters.length > 0 && (
        <Table headings={['Parameter', 'Type', 'Default', 'Description']}>
          {hook.parameters.map((parameter) => (
            <tr key={parameter.name}>
              <td className="font-mono whitespace-nowrap">
                {parameter.name}
                {parameter.required && (
                  <span className="text-error" title="Required">
                    *
                  </span>
                )}
              </td>
              <td>
                <Code>{parameter.type}</Code>
              </td>
              <td>
                {parameter.default ? <Code>{parameter.default}</Code> : '—'}
              </td>
              <td>
                <InlineMarkdown text={parameter.description} />
              </td>
            </tr>
          ))}
        </Table>
      )}

      <P>
        Returns <Code>{hook.returns.type}</Code>
        {hook.returns.description && (
          <>
            : <InlineMarkdown text={hook.returns.description} />
          </>
        )}
      </P>
    </section>
  )
}

function ApiReference({ entry }: { entry: string }) {
  const entryPoint = reference[entry]
  if (!entryPoint)
    throw new Error(`No API reference for "${entry}". Run pnpm generate:api.`)

  return (
    <>
      {entryPoint.components.map((component) => (
        <ComponentApi key={component.name} component={component} />
      ))}
      {entryPoint.hooks.map((hook) => (
        <HookApi key={hook.name} hook={hook} />
      ))}
    </>
  )
}

export { ApiReference }
