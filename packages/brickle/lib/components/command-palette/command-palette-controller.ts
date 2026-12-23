import { createMatcher } from './command-palette-search'
import { isEnabled } from './command-palette-selectors'
import type { CommandPaletteView } from './command-palette-view'

function getSearchText(item: HTMLElement) {
  return `${item.textContent} ${item.dataset['keywords'] ?? ''}`
}

class CommandPaletteController {
  private readonly view: CommandPaletteView
  private query = ''
  private isFiltering = true
  private hasMoved = false

  constructor(view: CommandPaletteView) {
    this.view = view
  }

  get activeItem() {
    return this.view.activeItem
  }

  connect() {
    this.refresh()
    return this.view.observe(() => this.refresh())
  }

  setFiltering(isFiltering: boolean) {
    this.isFiltering = isFiltering
    this.refresh()
  }

  refresh() {
    const { query } = this.view
    const isNewQuery = query !== this.query
    this.query = query
    if (isNewQuery) this.hasMoved = false

    const matches = this.findMatches()
    const hasMatches = matches.length > 0
    this.view.showItems(new Set(matches))
    this.view.showEmptyMessage(!hasMatches && query.trim() !== '')

    const nextItem = this.pickActive(matches.filter(isEnabled))
    this.view.markActive(nextItem)
    if (isNewQuery) this.view.scrollTo(nextItem)
  }

  activate(item: HTMLElement) {
    if (!isEnabled(item)) return
    this.hasMoved = true
    this.view.markActive(item)
  }

  move(step: 1 | -1) {
    const items = this.findEnabledMatches()
    const index = items.findIndex((item) => item === this.activeItem)
    const startIndex = index === -1 && step === -1 ? 0 : index
    const nextItem = items.at((startIndex + step) % items.length)
    if (!nextItem) return

    this.activate(nextItem)
    this.view.scrollTo(nextItem)
  }

  moveToGroup(step: 1 | -1) {
    const items = this.findEnabledMatches()
    const groupStarts = this.findGroupStarts(items)
    const activeIndex = items.findIndex((item) => item === this.activeItem)
    const groupIndex = groupStarts.findLastIndex(
      (item) => items.indexOf(item) <= activeIndex
    )
    const nextIndex = groupIndex + step
    const isPastEnd = nextIndex < 0 || nextIndex >= groupStarts.length
    if (isPastEnd && !this.view.isOnlyTabStop) return false

    const nextItem = groupStarts.at(nextIndex % groupStarts.length)
    if (nextItem) {
      this.activate(nextItem)
      this.view.scrollToGroup(nextItem)
    }
    return true
  }

  private findGroupStarts(items: HTMLElement[]) {
    return items.filter((item, index) => {
      const previousItem = items[index - 1]
      return (
        !previousItem ||
        this.view.groupOf(item) !== this.view.groupOf(previousItem)
      )
    })
  }

  private findMatches() {
    const { items } = this.view
    if (!this.isFiltering) return items
    const matches = createMatcher(this.query)
    return items.filter((item) => matches(getSearchText(item)))
  }

  private findEnabledMatches() {
    return this.findMatches().filter(isEnabled)
  }

  private pickActive(candidates: HTMLElement[]) {
    const { activeItem } = this
    const keepsActive =
      this.hasMoved && activeItem && candidates.includes(activeItem)
    return keepsActive ? activeItem : candidates[0]
  }
}

export { CommandPaletteController }
