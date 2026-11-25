<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Writing docs pages

Docs pages answer "how do I…". The pitch and slogans belong on the landing page, never in `/docs`.

- Open with one sentence saying what it is, then code the reader can copy.
- Write prose only for what the code can't show.
- Reference pages (Components, Decorations, Utilities, Hooks) keep this order: one sentence, `<Example>`, Usage, API reference, task sections such as "Closing the drawer", then Accessibility where it applies.
- A fact about one component goes on that component's page, not on a general page.
- Getting started stays small: Installation and Styling. Add a page there only for something every component shares.
- Don't list what the package exports: the sidebar and each page's API reference already do.
