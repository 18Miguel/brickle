# The alert dialog role is opt-in

A Drawer keeps the `dialog` role whatever its `closedby` value. Consumers who need an alert pass `role="alertdialog"` themselves.

An earlier version switched to `alertdialog` automatically when `closedby` was `"none"`. We dropped that because `closedby` describes how a drawer can be closed, while `alertdialog` says the content is urgent and needs a response. The two are independent: a navigation drawer or a long form can turn off light dismiss without being an alert, and announcing it as one misleads screen reader users. Only the consumer knows whether the content is urgent, so the role is theirs to set.

## Considered options

- **Switch to `alertdialog` when `closedby` is `"none"`**: rejected, because it announces non-urgent drawers as alerts.
- **An `alert` boolean prop**: rejected, because the native `role` attribute already says it and Brickle passes it through.
