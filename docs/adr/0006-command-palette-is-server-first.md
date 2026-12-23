# The Command palette is Server-first

A Command palette can hold hundreds of items and can sit in a Dialog, in a Drawer or directly on a page. A Server Component should be able to write all of it. Three decisions follow from that.

## Items are native elements

A Command palette is written as Parts, and each item renders a real link or button. Choosing an item clicks that element: `<a href>` goes to a page, `<button command="show-modal">` opens a dialog, and only an action that runs custom code needs a client file. It also keeps what the browser gives links, such as opening one in a new tab.

The palette is only the input and its results, and the consumer decides where it sits. Its one link to that container is that choosing an item closes the nearest `<dialog>`, unless the item sets `keepOpen`. Client-side navigation doesn't reload the page, so the dialog would otherwise stay open over the new one.

Rejected options:

- **An `items` array**: every custom item would need a render function, which a Server Component can't pass. It would suit very long lists better.
- **An `onSelect` prop on each item**: even going to a page would need client code.
- **A dialog built into the palette**: it would rule out a Drawer on phones and a palette placed directly on a page.
- **Leaving the closing to the consumer**: every palette in a dialog would need the same client code.

## State lives in the DOM

The palette keeps its state in the page, not in React. The root is the only client Part inside the palette. It listens for events from its children and writes `hidden`, `aria-selected`, `data-active` and the related ids onto their elements. A `MutationObserver` picks up items that are added, removed or changed.

Rejected options:

- **A store shared through React context**: built first, then replaced. It made every Part a client component, and it already had to read the items' text and order from the page.
- **A `<form>`**: it can't filter as you type or move the active item, and Enter would press its submit button instead of the active item.

## Tab moves between groups

Tab moves the active item to the first match of the next group and Shift+Tab to the previous one. A combobox normally lets Tab leave the field, but arrow keys alone are slow in a long list, and items are never Tab stops.

Tab must not trap the keyboard. Past the last group, or before the first, it moves focus as usual. It starts over only when the palette is in a modal dialog with nothing else to focus, where leaving would drop focus out of the page.

Rejected options:

- **Always starting over**: a palette on a page would trap the keyboard, and a close button next to one in a dialog couldn't be reached.
- **Another shortcut, such as Alt with an arrow key**: nobody would find it, and browsers already use some of them.

## The shortcut is an opt-in Part

⌘K and Ctrl+K open the dialog around the palette, so they have to work while the palette is closed. In a `lazy` Dialog the palette isn't on the page then, so its root can't listen for them. `CommandPaletteShortcut` is a small client Part that sits next to the dialog and points at it with `commandfor`, like a trigger does. Escape needs no Part, because the browser closes the `<dialog>`.

Rejected options:

- **Built into the root**: it would never run in a closed `lazy` Dialog, and every palette would take over a key on the whole page.
- **Leaving it to the consumer**: every palette in a dialog would need the same client code.
- **A prop for the key**: nothing needs another key yet.

## Consequences

- Items have the `option` role, so screen readers announce a link in the palette as an option, not as a link.
- React doesn't know about the attributes the palette writes. Items that stream into a palette already on the page may be changed before React hydrates them, and React then logs a hydration warning in development. The palette still works. We don't set `suppressHydrationWarning`, because it would also hide the consumer's own mismatches. A palette in a `lazy` Dialog is never hydrated, so it doesn't warn.
- A consumer that stops an event from bubbling hides it from the palette.
- A Part used outside a palette does nothing, without an error.
- People don't expect Tab to move between groups in a search field, so the consumer should show the shortcut.
