# Toasts are text, rendered by the region

A Toast is raised with text, `toast('Saved')`, and options that hold no markup. Its markup is written once, as Parts inside `ToastRegion`, and the region repeats it for every toast.

Something has to turn the text into elements the consumer can style. A render function would do it, but a Server Component can't pass one (see [ADR 0005](0005-components-are-server-first.md)), and the region belongs in a layout. Children made of Parts can be passed, and each Part fills itself in from the toast it is rendered for.

Raising a toast from code needs a client file, because it answers something that happened in the browser. `ToastMount` covers the rest: a Server Component renders it with a message, and it raises the toast when it reaches the page. An action can be a Server Function, so Undo doesn't need a client file either.

## Considered options

- **Pass JSX to `toast()`**: rejected, because markup would be spread over every call.
- **A render function on the region**: rejected, because the layout would need a client file.
- **A `Toast` with an `open` prop**: rejected, because every use would manage its own state.

## Consequences

- Every toast shares one markup. What differs is styled through `data-type`, a free-form value that Brickle gives no meaning.
- Toasts need JavaScript to appear, including the ones a Server Component raises. A result that must be readable without it belongs in the page.
