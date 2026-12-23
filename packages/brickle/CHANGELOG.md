# @brickle/react

## 0.2.0

### Minor Changes

- 6b95c6f: Add **Dialog**: a centred modal built on the native dialog, opened and closed without state or handlers.

  **Dialog** and **Drawer** accept `lazy`, which mounts the content only while they are open.

  `react-dom` 19 is now a peer dependency next to `react`.

- 4caa488: Add **Command Palette**: a search input with a list of links and actions, filtered as you type and driven from the keyboard. Tab and Shift+Tab jump between groups, and `CommandPaletteShortcut` opens it with ⌘K or Ctrl+K. Its items can be written in a Server Component.
- 1c91546: Add **Responsive Dialog**: a modal that slides in from the bottom like a Drawer below 640px, and is centred like a Dialog from there up. It is one element switched by CSS, so its content keeps its state when the viewport changes.

## 0.1.0

### Minor Changes

- f62d371: First release of Brickle: unstyled, accessible React components for React 19.

  - **Button**: a native button that never submits a form by accident, with `asChild` composition.
  - **Code Block**: syntax-highlighted code with a header and copy button, plus two opt-in themes, `brickle` and `github`.
  - **Drawer**: a side panel built on the native dialog, dragged from its handle.
  - **Dot Pattern** and **Reeded Glass**: decorations.
  - **Slot**: the utility behind `asChild`, for your own components.
  - **useMediaQuery** and **useReducedMotion** hooks.
