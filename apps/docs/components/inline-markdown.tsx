import { Code } from './prose'

function InlineMarkdown({ text }: { text: string }) {
  return text
    .split(/(`[^`]+`)/)
    .map((part, index) =>
      part.startsWith('`') && part.endsWith('`') ? (
        <Code key={index}>{part.slice(1, -1)}</Code>
      ) : (
        part
      )
    )
}

export { InlineMarkdown }
