# Components are server-first

Every Brickle component can be used from a Server Component without adding `'use client'` to the consumer's file, and its HTML is useful before JavaScript loads. When a component needs client code, that code stays in the smallest Part possible.

Server Components can't pass functions to client Parts, so no component may require a function prop. Behaviour goes through what HTML already offers instead: links, buttons, `command` and `commandfor`, and serializable props. Function props such as `onClick` still pass through for consumers who work in client code.

A component may offer an opt-in that gives up the useful HTML, such as mounting a dialog's content only when it opens. It is never the default.

## Considered options

- **Mark every component `'use client'`**: rejected, because everything would move into the client bundle, including components that need no JavaScript.
- **Callback props as the main API, such as `onSelect`**: rejected, because each use would need a client file, even to go to a page.
