# The File field is a native input

`FileField` selects files and never sends them. The chosen files live in a native, visible `<input type="file">`, and everything else in the field, such as the list of files, only reflects what that input holds.

This makes it a normal form field. Choosing files and submitting them works before JavaScript loads, a Server Component can write all of it, and `required`, `FormData`, `onChange` and form reset behave as they do for any input. JavaScript adds the rest: dropping on the whole field, pasting, folders, limits, and adding to the selection instead of replacing it.

A prototype ([#32](https://github.com/18Miguel/brickle/issues/32)) confirmed that a script can write files back to the input in Chromium, Firefox and Safari on iOS, and that they are then submitted, satisfy `required` and show in the input's own text.

## Considered options

- **Upload each file as it is chosen**: rejected, because the consumer would have to supply the transport as a function, and a Server Component can only pass a Server Function, which can't report upload progress.
- **Keep the files in React state**: rejected, because the form would need client code to submit them, and nothing would work before JavaScript.
- **Hide the input behind a button**: rejected, because the names of the chosen files would be invisible until JavaScript loads. Consumers can still hide it themselves.

## Consequences

- Files travel in the form's request, so there is no progress per file, and the server's limit on the size of a request applies to all of them together.
- With `multiple`, choosing files again adds to the selection, while a native input replaces it. Before JavaScript loads, it still replaces.
- The browser replaces the selection before Brickle can add to it, so the field keeps a copy of the list to merge with. The input is still what gets submitted, and the copy is written back to it on every change.
- Folders are submitted as a flat set of files, without their paths. Chromium and Firefox would submit the path as the file's name, so files from the folder picker are copied without it.
- The browser words the input's own text, such as "No file chosen".
- A form reset clears the files. React resets a form after its action finishes, even when the action returns errors, so the documentation shows how to submit without losing them.
- Limits are a convenience for the user. The server still has to validate.
