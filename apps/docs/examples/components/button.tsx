import { Button, type ButtonProps } from '@brickle/react/button'
import { cn } from 'cn'

function BaseButton({ className, ...props }: ButtonProps) {
  return (
    <Button
      className={cn(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap',
        'rounded-lg border border-transparent px-4 py-2 text-sm font-medium no-underline',
        'bg-zinc-900 text-white enabled:hover:bg-zinc-700',
        'dark:bg-white dark:text-zinc-900 dark:enabled:hover:bg-zinc-200',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white',
        'transition-colors active:not-aria-[haspopup]:translate-y-px motion-reduce:transition-none',
        'aria-disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}

function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <BaseButton>Save changes</BaseButton>

      <BaseButton
        className={cn(
          'border-zinc-300 bg-transparent text-inherit hover:bg-zinc-100',
          'dark:border-zinc-700 dark:bg-transparent dark:text-inherit dark:hover:bg-zinc-800'
        )}
        asChild
      >
        <a href="#bricks">View bricks</a>
      </BaseButton>

      <BaseButton disabled>Saving…</BaseButton>
    </div>
  )
}

export { BaseButton }
export default Demo
