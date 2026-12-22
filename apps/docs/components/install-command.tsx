import { cn } from 'cn'
import { useId } from 'react'

import { CodeFigure } from '@/components/code-figure'

const PACKAGE_MANAGERS = [
  {
    name: 'pnpm',
    command: 'pnpm add',
    panel: 'group-has-[[value=pnpm]:checked]/install:block'
  },
  {
    name: 'npm',
    command: 'npm install',
    panel: 'group-has-[[value=npm]:checked]/install:block'
  },
  {
    name: 'yarn',
    command: 'yarn add',
    panel: 'group-has-[[value=yarn]:checked]/install:block'
  }
] as const

interface InstallCommandProps {
  packages?: string
  className?: string
}

function InstallCommand({
  packages = '@brickle/react',
  className
}: InstallCommandProps) {
  const name = useId()
  return (
    <div
      className={cn(
        'group/install my-6 overflow-hidden rounded-xl border border-base-300 bg-base-200/60',
        className
      )}
    >
      <fieldset className="flex gap-1 border-b border-base-300 px-2 py-1.5">
        <legend className="sr-only">Package manager</legend>
        {PACKAGE_MANAGERS.map((manager, index) => (
          <label
            key={manager.name}
            className="cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs opacity-70 select-none has-checked:bg-base-100 has-checked:opacity-100 has-focus-visible:outline-2"
          >
            <input
              type="radio"
              name={name}
              value={manager.name}
              defaultChecked={index === 0}
              className="sr-only"
            />
            {manager.name}
          </label>
        ))}
      </fieldset>
      {PACKAGE_MANAGERS.map((manager) => (
        <CodeFigure
          key={manager.name}
          code={`${manager.command} ${packages}`}
          language="bash"
          className={cn(
            'my-0 hidden rounded-none border-0 bg-transparent',
            manager.panel
          )}
        />
      ))}
    </div>
  )
}

export { InstallCommand, type InstallCommandProps }
