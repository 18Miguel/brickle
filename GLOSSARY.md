# Brickle

An unstyled React component library, in the spirit of Radix UI and Base UI, plus the documentation site that teaches people to use it.

## Language

**Unstyled**:
A component that carries no visual opinion: it ships only the CSS its behaviour or layout needs to work, and leaves everything visual to the consumer.
_Avoid_: Headless (Brickle does ship some CSS), bare, raw

**Server-first**:
A component that can be used from a Server Component as it is, and whose HTML is useful before JavaScript loads.
_Avoid_: RSC-compatible, isomorphic, zero-JS (a Server-first component may still ship some)

**Behavioural CSS**:
The minimal, `brickle:`-prefixed CSS a component ships so that it functions, such as a Drawer's position for its side.
_Avoid_: Default styles, base theme

**UA reset**:
Behavioural CSS that removes a browser default which fights a component's layout, such as a native dialog's border and padding. Browser defaults that do no harm, like the dialog's background, are left alone.
_Avoid_: Normalize, preflight

**Part**:
One exported piece of a compound component that renders a single element, such as `CodeBlockHeader` or `DrawerHandle`. The root Part carries the component's own name, such as `CodeBlock`.
_Avoid_: Slot (that is `asChild`'s `Slot`), sub-component

**Composition**:
Handing a component's behaviour to an element of your own with `asChild`: the component renders its single child instead of its default element, merging its props into it.
_Avoid_: Polymorphism, `as` prop

**Slot**:
The utility that powers Composition, also exported for building your own components.
_Avoid_: Part (a Part is a piece of a compound component)

**Alert drawer**:
A Drawer that interrupts the user with something urgent and needs a response, such as confirming a deletion. It is a way of using Drawer, not a component of its own.
_Avoid_: Alert dialog (that is the ARIA role), confirmation drawer

**Responsive dialog**:
A modal that is a Drawer on narrow viewports and a Dialog on wider ones. It stays the same element, so what is inside keeps its state when the viewport changes.
_Avoid_: Adaptive dialog, dialog drawer, sheet

**Toast**:
A brief message about something that just happened, such as a saved change. It never needs a response, though it can offer one action, such as Undo.
_Avoid_: Notification, snackbar, alert (something that needs a response is an Alert drawer)

**Toast region**:
The labelled place on the page where every Toast appears. It holds the markup that all of them share.
_Avoid_: Toaster, viewport, provider, container

**Command palette**:
A search input with a list of items it filters, where choosing an item goes to a page or runs an action.
_Avoid_: Command search, command menu, Command (that is the browser attribute `DrawerTrigger` uses), Combobox (that picks a value for a form)

**File field**:
A form field whose value is the files the user has chosen. It only selects them: they leave the page when the form is submitted.
_Avoid_: File upload, uploader (it never sends anything itself), file picker (that is the browser's own window), dropzone (dropping is only one way in)

**Rejected file**:
A file the user tried to add to a File field that broke one of its limits, such as the maximum size. It never becomes part of the field's value, so it doesn't make the form invalid.
_Avoid_: Invalid file, failed file, upload error

**Styling hook**:
A public data attribute a component sets on its element (such as `data-side` or `data-dragging`) for consumers to style against. Each one is documented with its possible values.
_Avoid_: State attribute, selector

**Theme**:
An opt-in stylesheet that styles a component's styling hooks, such as the Code Block's `data-token` colours and `data-highlighted` lines, from the moment it is imported. It is never loaded by default, so the component stays Unstyled.
_Avoid_: Skin, preset, default styles, color scheme

**Color scheme**:
The visitor's choice of how the documentation site is coloured: auto, light or dark. Auto follows the operating system's preference.
_Avoid_: Theme (a Theme is a component's opt-in stylesheet), mode, appearance

**Resolved color scheme**:
The light or dark that a Color scheme actually shows. Auto resolves through the operating system's preference, so two Color schemes can share the same Resolved color scheme.
_Avoid_: Effective theme, current mode

**Decoration**:
A purely visual component, such as Dot Pattern, that has no behaviour, is hidden from assistive technology and ignores the pointer. It is the one place Brickle draws something, and the consumer still controls its colour and sizing.
_Avoid_: Effect, background, ornament

**Site style**:
The documentation site's own look: its palette, type, cursor and landing visuals. It belongs to the site, never ships in the package, and never reaches an Example.
_Avoid_: Theme (a Theme is a component's opt-in stylesheet), docs theme, brand

**Site search**:
The documentation site's own Command palette, which finds its pages and their sections and runs site actions, such as changing the Color scheme.
_Avoid_: Command palette on its own (that is the component), docs search, search bar

**Example**:
A live demo of Brickle rendered in its own isolated document, with its own minimal styles and none of the Site style, so it behaves the way Brickle would in a consumer's app.
_Avoid_: Demo, preview, playground

**Watermark**:
The `data-brickle` attribute that tags an element as rendered by Brickle. It is internal and not a styling hook.
_Avoid_: Calling it a styling hook, or documenting it as public API
