import { DISABLED_SELECTOR, selectPart } from './command-palette-selectors'

const OBSERVED_ATTRIBUTES = [
  'value',
  'disabled',
  'aria-disabled',
  'data-keywords'
]

function isVisible(element: HTMLElement) {
  return element.checkVisibility?.({ visibilityProperty: true }) ?? true
}

function reveal(element: HTMLElement | null) {
  element?.scrollIntoView?.({ block: 'nearest' })
}

class CommandPaletteView {
  private readonly root: HTMLElement
  private readonly idPrefix: string
  private idCount = 0

  constructor(root: HTMLElement, idPrefix: string) {
    this.root = root
    this.idPrefix = idPrefix
  }

  get query() {
    return this.input?.value ?? ''
  }

  get items() {
    return [...this.root.querySelectorAll<HTMLElement>(selectPart('item'))]
  }

  get activeItem() {
    return this.root.querySelector<HTMLElement>(
      `${selectPart('item')}[data-active]`
    )
  }

  get isOnlyTabStop() {
    const dialog = this.root.closest('dialog')
    if (!dialog?.matches(':modal')) return false
    return ![...dialog.querySelectorAll<HTMLElement>('*')].some(
      (element) =>
        element !== this.input &&
        element.tabIndex >= 0 &&
        !element.matches(':disabled') &&
        isVisible(element)
    )
  }

  groupOf(item: HTMLElement) {
    return item.closest<HTMLElement>(selectPart('group'))
  }

  observe(onChange: () => void) {
    const observer = new MutationObserver(onChange)
    observer.observe(this.root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: OBSERVED_ATTRIBUTES
    })
    return () => observer.disconnect()
  }

  showItems(visibleItems: ReadonlySet<HTMLElement>) {
    for (const item of this.items) {
      item.hidden = !visibleItems.has(item)
      item.tabIndex = -1
    }
    this.showGroups()
    this.showList(visibleItems.size > 0)
  }

  showEmptyMessage(isEmpty: boolean) {
    const message = this.findPart('empty')?.firstElementChild
    if (message instanceof HTMLElement) message.hidden = !isEmpty
  }

  markActive(item: HTMLElement | undefined) {
    const previousItem = this.activeItem
    if (previousItem && previousItem !== item) {
      delete previousItem.dataset['active']
      previousItem.setAttribute('aria-selected', 'false')
    }
    if (!item) {
      this.input?.removeAttribute('aria-activedescendant')
      return
    }
    item.dataset['active'] = 'true'
    item.setAttribute('aria-selected', 'true')
    this.input?.setAttribute('aria-activedescendant', this.ensureId(item))
  }

  scrollTo(item: HTMLElement | undefined) {
    if (!item) return
    const group = this.groupOf(item)
    const firstItem = group?.querySelector(
      `${selectPart('item')}:not([hidden], ${DISABLED_SELECTOR})`
    )
    if (group && item === firstItem) reveal(this.headingOf(group))
    reveal(item)
  }

  scrollToGroup(item: HTMLElement) {
    reveal(this.groupOf(item))
    this.scrollTo(item)
  }

  private get input() {
    const input = this.findPart('input')
    return input instanceof HTMLInputElement ? input : null
  }

  private showGroups() {
    const groups = this.root.querySelectorAll<HTMLElement>(selectPart('group'))
    for (const group of groups) {
      group.hidden = !group.querySelector(`${selectPart('item')}:not([hidden])`)
      const heading = this.headingOf(group)
      if (heading) this.nameAfter(group, heading)
    }
  }

  private showList(hasItems: boolean) {
    const input = this.input
    const list = this.findPart('list')
    input?.setAttribute('aria-expanded', String(hasItems))
    if (!list) return

    list.hidden = !hasItems
    if (!input) return
    input.setAttribute('aria-controls', this.ensureId(list))
    this.nameAfter(list, input)
  }

  private headingOf(group: HTMLElement) {
    return group.querySelector<HTMLElement>(selectPart('group-heading'))
  }

  private nameAfter(element: HTMLElement, namer: HTMLElement) {
    if (element.matches('[aria-label], [aria-labelledby]')) return
    element.setAttribute('aria-labelledby', this.ensureId(namer))
  }

  private findPart(name: 'input' | 'list' | 'empty') {
    return this.root.querySelector<HTMLElement>(selectPart(name))
  }

  private ensureId(element: HTMLElement) {
    if (!element.id) {
      this.idCount += 1
      element.id = `${this.idPrefix}-${this.idCount}`
    }
    return element.id
  }
}

export { CommandPaletteView }
