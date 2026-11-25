# A Drawer drags only from its handle

A Drawer can be dragged to close only by its `DrawerHandle`. Swiping the drawer's content scrolls the content and never moves the drawer, even when the content is scrolled to the top.

Native sheets on phones also let you drag from the content once it is scrolled to the top. We chose not to copy that. Dragging from content means every gesture has to be classified as a scroll or a drag. That guess gets nested scroll areas, horizontal carousels, text selection and form controls wrong in different ways on each browser, and it is where most drawer libraries collect their bugs. The handle exists to be the drag surface. Keeping it the only one means a gesture on the content always does what it would do anywhere else on the page. To make the single surface easy to hit, the handle's hit area is at least 24px, and 44px on touch screens.

## Considered options

- **Drag from content when it is scrolled to the top**: rejected, because classifying gestures is fragile and breaks content that scrolls or takes gestures of its own.
- **An opt-in prop to drag from content**: rejected, because it would carry the same fragility under a flag and need support forever.
