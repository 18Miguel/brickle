# Drawer light dismiss has a client fallback

A Drawer closes on a click outside through the native `closedby="any"`. Safari has not shipped `closedby`, so on iPhone tapping the backdrop did nothing. The Drawer now renders a small client Part inside its `<dialog>`, only when `closedby` is `"any"`, that adds the same behaviour only when `HTMLDialogElement` lacks `closedBy`, and does nothing anywhere else.

The fallback lives in its own `'use client'` module that renders nothing and finds the dialog by its `id`. That keeps `Drawer` itself a server component, so its markup and closed state still arrive before JavaScript, and the extra code is a single effect that turns itself off once Safari ships `closedby`. It mirrors native light dismiss: the press must start and end on the backdrop, and it closes with `requestClose()` so the `cancel` event still fires.

## Considered options

- **Wait for WebKit and document the gap**: rejected, because iPhone users cannot close a drawer by tapping outside, which they expect.
- **An outside polyfill package**: rejected, because it patches every dialog on the page and adds a dependency for one behaviour.
- **Put the fallback in `DrawerHandle`**: rejected, because drawers without a handle would still not close on tap.
- **Make `Drawer` a client component**: rejected, because it would move the dialog's rendering into the client bundle.
