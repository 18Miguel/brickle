'use client'

import { type ReactNode, Suspense, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

function waitForPendingClick() {
  return new Promise((resolve) => setTimeout(resolve))
}

interface DialogLazyContentProps {
  dialogId: string
  defaultMounted: boolean | undefined
  children: ReactNode
}

function DialogLazyContent({
  dialogId,
  defaultMounted = false,
  children
}: DialogLazyContentProps) {
  const [isMounted, setIsMounted] = useState<boolean>(defaultMounted)
  const [reopenings, setReopenings] = useState(0)

  useEffect(() => {
    const dialog = document.getElementById(dialogId)
    if (!(dialog instanceof HTMLDialogElement)) return undefined

    let isClosing = false

    const mountContent = () => {
      if (isClosing) setReopenings((count) => count + 1)
      isClosing = false
      setIsMounted(true)
    }

    const syncWithDialog = async () => {
      if (dialog.open) {
        mountContent()
        return
      }
      isClosing = true
      await waitForPendingClick()
      await Promise.allSettled(
        dialog.getAnimations().map((animation) => animation.finished)
      )
      if (!dialog.open) setIsMounted(false)
    }

    const handleBeforeToggle = (event: ToggleEvent) => {
      if (event.newState === 'open') flushSync(mountContent)
    }

    const observer = new MutationObserver(() => void syncWithDialog())
    observer.observe(dialog, { attributeFilter: ['open'] })
    dialog.addEventListener('beforetoggle', handleBeforeToggle)
    if (dialog.open) void syncWithDialog()

    return () => {
      observer.disconnect()
      dialog.removeEventListener('beforetoggle', handleBeforeToggle)
    }
  }, [dialogId])

  return isMounted ? <Suspense key={reopenings}>{children}</Suspense> : null
}

export { DialogLazyContent }
