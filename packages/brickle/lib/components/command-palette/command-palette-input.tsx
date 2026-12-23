import type { BrickleComponentProps } from '@shared/types'

type CommandPaletteInputProps = BrickleComponentProps<'input'>

/**
 * The palette's search field. Focus stays here while the arrow keys move the active item, Tab and
 * Shift+Tab jump between groups, and Enter chooses. Name it with `aria-label` or by wrapping it in a `<label>`.
 */
function CommandPaletteInput(props: CommandPaletteInputProps) {
  return (
    <input
      data-brickle="command-palette-input"
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="true"
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="none"
      spellCheck={false}
      enterKeyHint="go"
      {...props}
    />
  )
}

export { CommandPaletteInput, type CommandPaletteInputProps }
