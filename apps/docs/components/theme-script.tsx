const THEME_STORAGE_KEY = 'brickle-theme'

function syncTheme(storageKey: string) {
  const root = document.documentElement

  if (window.parent === window) {
    try {
      root.dataset['theme'] = localStorage.getItem(storageKey) ?? 'auto'
    } catch {
      root.dataset['theme'] = 'auto'
    }
    return
  }

  const parentRoot = window.parent.document.documentElement
  const copyTheme = () => {
    root.dataset['theme'] = parentRoot.dataset['theme'] ?? 'auto'
  }
  copyTheme()
  new MutationObserver(copyTheme).observe(parentRoot, {
    attributeFilter: ['data-theme']
  })
}

function ThemeScript() {
  return (
    <script>{`(${syncTheme.toString()})(${JSON.stringify(THEME_STORAGE_KEY)})`}</script>
  )
}

export { THEME_STORAGE_KEY, ThemeScript }
