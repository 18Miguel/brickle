'use client'

import { useEffect } from 'react'

function isOutside(dialog: HTMLDialogElement, event: MouseEvent) {
  const rect = dialog.getBoundingClientRect()
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
}

function DialogLightDismiss({ dialogId }: { dialogId: string }) {
  useEffect(() => {
    if ('closedBy' in HTMLDialogElement.prototype) return undefined
    const dialog = document.getElementById(dialogId)
    if (!(dialog instanceof HTMLDialogElement)) return undefined

    let pressedOutside = false

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = event.target === dialog && isOutside(dialog, event)
    }

    const handleClick = (event: MouseEvent) => {
      const wasPressedOutside = pressedOutside
      pressedOutside = false
      if (!wasPressedOutside || event.target !== dialog) return
      if (!isOutside(dialog, event)) return
      if (typeof dialog.requestClose === 'function') dialog.requestClose()
      else dialog.close()
    }

    dialog.addEventListener('pointerdown', handlePointerDown)
    dialog.addEventListener('click', handleClick)
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown)
      dialog.removeEventListener('click', handleClick)
    }
  }, [dialogId])

  return null
}

export { DialogLightDismiss }
