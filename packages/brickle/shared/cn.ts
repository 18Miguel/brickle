import { clsx, twMerge, type ClassValue } from 'cn'

const PREFIX = 'brickle:'

function cn(...inputs: ClassValue[]): string {
  const classes = clsx(inputs).split(/\s+/).filter(Boolean)
  const unprefixed = classes.map((name) =>
    name.startsWith(PREFIX) ? name.slice(PREFIX.length) : name
  )
  const merged = twMerge(unprefixed.join(' ')).split(' ').filter(Boolean)

  const kept: string[] = []
  let index = classes.length - 1
  for (let mergedIndex = merged.length - 1; mergedIndex >= 0; mergedIndex--) {
    while (index >= 0 && unprefixed[index] !== merged[mergedIndex]) index--
    const name = classes[index]
    if (name !== undefined) kept.unshift(name)
    index--
  }
  return kept.join(' ')
}

export { cn }
