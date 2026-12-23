type PartName = 'input' | 'list' | 'group' | 'group-heading' | 'item' | 'empty'

const DISABLED_SELECTOR = ':disabled, [aria-disabled="true"]'

function selectPart(name: PartName) {
  return `[data-brickle="command-palette-${name}"]`
}

function isEnabled(item: HTMLElement) {
  return !item.matches(DISABLED_SELECTOR)
}

export { DISABLED_SELECTOR, isEnabled, selectPart }
