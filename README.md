# Brickle

[![npm version](https://img.shields.io/npm/v/@brickle/react)](https://www.npmjs.com/package/@brickle/react)

Unstyled React components. Accessible behaviour on top of the web platform. Every pixel stays yours.

## Install

```sh
pnpm add @brickle/react
```

Brickle needs React 19 or later.

## Usage

Every component has its own entry point, so you only ship what you use.

```tsx
import { Drawer, DrawerClose, DrawerTrigger } from '@brickle/react/drawer'

export function Settings() {
  return (
    <>
      <DrawerTrigger commandfor="settings">Open settings</DrawerTrigger>
      <Drawer id="settings" side="right" aria-labelledby="settings-title">
        <h2 id="settings-title">Settings</h2>
        <DrawerClose commandfor="settings">Done</DrawerClose>
      </Drawer>
    </>
  )
}
```

Style it like the element it renders: Tailwind, CSS modules or plain CSS.

## Development

```sh
pnpm install
pnpm dev
```

| Command           | What it does                |
| ----------------- | --------------------------- |
| `pnpm build`      | Build every package         |
| `pnpm test`       | Run the tests, axe included |
| `pnpm typecheck`  | Type-check every package    |
| `pnpm lint:check` | Lint with oxlint            |
| `pnpm format`     | Format with oxfmt           |
| `pnpm changeset`  | Record a change for release |

`packages/brickle` is the library, `apps/docs` is the docs site.

## License

[MIT](LICENSE)
