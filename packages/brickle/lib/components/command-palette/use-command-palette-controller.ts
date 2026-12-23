'use client'

import { useEffect, useId, useRef } from 'react'

import { CommandPaletteController } from './command-palette-controller'
import { CommandPaletteView } from './command-palette-view'

function useCommandPaletteController(isFiltering: boolean) {
  const idPrefix = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<CommandPaletteController>(null)

  useEffect(() => {
    if (!rootRef.current) return undefined
    const view = new CommandPaletteView(rootRef.current, idPrefix)
    const controller = new CommandPaletteController(view)
    controllerRef.current = controller
    return controller.connect()
  }, [idPrefix])

  useEffect(
    () => controllerRef.current?.setFiltering(isFiltering),
    [isFiltering]
  )

  return { rootRef, controllerRef }
}

export { useCommandPaletteController }
