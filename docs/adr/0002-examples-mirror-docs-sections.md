# Examples mirror the docs sections

Examples are grouped by the docs site's sections (`components`, `decorations`, `hooks` and `utilities`), one `.tsx` file per page. An Example's name is its file path, its iframe URL and its docs page path, so `examples/decorations/dot-pattern.tsx` is the Example for `/docs/decorations/dot-pattern`. Images an Example needs live in a shared `examples/assets` folder, and pieces that several Examples can use, such as `Icon`, live in `examples/shared`. `BaseButton` is the exception: it stays in the Button Example, because the docs page shows that file's source and the button's styles are what it teaches.

This differs from the package, where Decorations sit inside `lib/components`. An Example exists to illustrate one docs page, so it follows the site's structure, not the package's. Each page has one Example, so a folder per component held a single `basic.tsx` file and added nothing.

## Considered options

- **Mirror the package layout**: rejected, because Decorations would sit under `components` while their pages sit under `decorations`, and an Example's name would no longer match its page.
- **A folder per component with named variants**: rejected, because nearly every folder held one file. A page that needs a second demo can show it as a code block.
