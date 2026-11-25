import type { BrickleComponentProps } from '@shared/types'

type CodeBlockHeaderProps = BrickleComponentProps<'figcaption'>

/**
 * The caption of a `CodeBlock`, usually its filename, and a place for actions such as
 * `CodeBlockCopy`. Names the figure for assistive technology.
 */
function CodeBlockHeader({ ...props }: CodeBlockHeaderProps) {
  return <figcaption data-brickle="code-block-header" {...props} />
}

export { CodeBlockHeader, type CodeBlockHeaderProps }
