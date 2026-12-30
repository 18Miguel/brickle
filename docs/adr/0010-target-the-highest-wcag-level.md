# Target the highest WCAG level

Brickle targets the highest conformance level of the latest WCAG version that is a W3C Recommendation. In December 2026 that is WCAG 2.2, level AAA. The target moves when W3C publishes a new Recommendation, so check [the current version](https://www.w3.org/TR/WCAG/) when planning a component. Working drafts, such as WCAG 3.0, don't count.

W3C advises against requiring AAA for entire sites, because some content can't meet every criterion. We chose it anyway because Brickle ships components, not content. An app can only reach AAA if its components allow it, and a consumer can't easily fix behaviour that a component gets wrong.

Some criteria depend on what the consumer controls, such as contrast in an Unstyled component. There, Brickle must not get in the way, and the component's page says what is left to the consumer. A component that can't meet a criterion records why in an ADR.

## Considered options

- **Target AA**: rejected, because it is the usual legal minimum, and it would stop consumers who need AAA from using Brickle.
- **Name a fixed version**: rejected, because the target would go out of date without anyone noticing.

## Consequences

- Between two designs, the one that meets the higher criterion is the default, even when it is less common. [ADR 0008](0008-toasts-stay-until-dismissed.md) is an example.
- Passing the axe tests isn't enough. axe can only check some criteria, and ours run without rendering, so contrast and target size are checked by hand.
- The axe tags in the test setup have to be updated along with the target.
