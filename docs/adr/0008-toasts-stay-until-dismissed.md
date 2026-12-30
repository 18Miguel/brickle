# Toasts stay until dismissed

A Toast stays on the page until the user closes it or chooses its action. Nothing removes it on a timer by default. A `duration` can be set on a single toast, and the documentation says what it costs.

Brickle aims for the highest WCAG level, and success criterion 2.2.3 (AAA) doesn't allow timing to be an essential part of an activity. People who read slowly, use a magnifier or were looking elsewhere miss a message that leaves by itself, and may never reach its action.

## Considered options

- **Close after a few seconds and pause on hover and focus**: rejected as the default, because pausing only helps someone who has already found the toast.
- **Close plain toasts and keep the ones with an action**: rejected, because a missed message is still missed.
- **Show at most three and queue the rest**: rejected, because nothing expires, so a queued toast could stay hidden for good.

## Consequences

- Every toast is shown, and the region scrolls when they don't fit.
- Raising a message that is already showing replaces it, so copying the same link five times doesn't leave five toasts. Toasts with an action are never replaced, because each action belongs to its own event.
