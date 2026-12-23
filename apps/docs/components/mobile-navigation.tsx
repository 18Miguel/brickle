import {
  Drawer,
  DrawerClose,
  DrawerHandle,
  DrawerTrigger
} from '@brickle/react/drawer'

import { BrickleMark } from './brickle-mark'
import { Sidebar } from './sidebar'

const MOBILE_NAVIGATION_ID = 'mobile-navigation'

function MobileNavigationTrigger() {
  return (
    <DrawerTrigger
      commandfor={MOBILE_NAVIGATION_ID}
      aria-label="Open navigation"
      className="flex size-9 shrink-0 items-center justify-center rounded-lg hover:bg-base-200 lg:hidden"
    >
      <span aria-hidden="true">☰</span>
    </DrawerTrigger>
  )
}

function MobileNavigation() {
  return (
    <Drawer
      id={MOBILE_NAVIGATION_ID}
      side="left"
      aria-label="Navigation"
      className="rounded-r-xl bg-base-100 p-4 shadow-lg"
    >
      <DrawerHandle />
      <div className="mb-4 flex items-center justify-between">
        <span className="flex items-center gap-2 font-bold">
          <BrickleMark /> Brickle
        </span>
        <DrawerClose
          commandfor={MOBILE_NAVIGATION_ID}
          aria-label="Close navigation"
          className="flex size-9 items-center justify-center rounded-lg hover:bg-base-200"
        >
          <span aria-hidden="true">✕</span>
        </DrawerClose>
      </div>
      <Sidebar />
    </Drawer>
  )
}

export { MobileNavigation, MobileNavigationTrigger }
