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

  useEffect(() => {
    const dialog = document.getElementById(dialogId)
    if (!(dialog instanceof HTMLDialogElement)) return undefined

    const syncWithDialog = async () => {
      if (dialog.open) {
        setIsMounted(true)
        return
      }
      await waitForPendingClick()
      await Promise.allSettled(
        dialog.getAnimations().map((animation) => animation.finished)
      )
      if (!dialog.open) setIsMounted(false)
    }

    const handleBeforeToggle = (event: ToggleEvent) => {
      if (event.newState === 'open') flushSync(() => setIsMounted(true))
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

  return isMounted ? <Suspense>{children}</Suspense> : null
}

export { DialogLazyContent }
