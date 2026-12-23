'use client'

import { useEffect } from 'react'

interface CommandPaletteShortcutProps {
  /** The `id` of the Dialog or Drawer that holds the palette. */
  commandfor: string
}

function isShortcut(event: KeyboardEvent) {
  const hasModifier = event.metaKey || event.ctrlKey
  if (!hasModifier || event.altKey || event.shiftKey) return false
  return event.key.toLowerCase() === 'k'
}

/**
 * Opens and closes the Dialog or Drawer named by `commandfor` with ⌘K or Ctrl+K, from anywhere on
 * the page. It renders nothing. Place it next to the dialog, not inside it.
 */
function CommandPaletteShortcut({ commandfor }: CommandPaletteShortcutProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || !isShortcut(event)) return
      const dialog = document.getElementById(commandfor)
      if (!(dialog instanceof HTMLDialogElement)) return

      event.preventDefault()
      if (event.repeat) return
      if (dialog.open) dialog.close()
      else dialog.showModal()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [commandfor])

  return null
}

export { CommandPaletteShortcut, type CommandPaletteShortcutProps }
