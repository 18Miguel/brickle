# The Responsive dialog is one element switched by CSS

`ResponsiveDialog` renders a single native `<dialog>` that is a bottom Drawer below 640px and a centred Dialog from there up. Only CSS media queries switch it. Nothing in JavaScript knows which form is showing.

A phone can be rotated and a window resized while the modal is open. With one element, typed text, scroll position and focus survive that. The form is also right on the first paint and in a Server Component, because it doesn't wait for JavaScript to measure the viewport.

## Considered options

- **Choose between Dialog and Drawer with `useMediaQuery`**: rejected, because it needs a client file, can paint the wrong form first, and replaces the element when the viewport crosses the width, which closes the modal and loses its content's state.
- **Render both and hide one**: rejected, because it duplicates the content and its ids, and an open modal can't be handed from one `<dialog>` to the other.
- **A prop for the side or the width**: rejected for now, because each value would need its own CSS and nothing needs another one yet.

## Consequences

- No Styling hook can say which form is showing. Consumers style each form with a media query at 640px (`40rem`, so it follows the browser's font size), so the documentation states that width.
- The width is fixed in the Behavioural CSS. A consumer who changes Tailwind's `sm` has to use `40rem` in the classes that style each form.
- The positions of Drawer and Dialog are written again with media queries instead of being shared, because the class names have to appear in full in the component's file. Each one is scoped to its own side of 640px, so another component's stylesheet, loaded later, can't override it.
