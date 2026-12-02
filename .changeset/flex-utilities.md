---
'astrostyle': minor
---

Flex and alignment utilities (#50), each with a mobile-first `@<breakpoint>` variant:

- Direction and wrap: `ap-u-flex-row`, `ap-u-flex-row-reverse`, `ap-u-flex-column`, `ap-u-flex-column-reverse`, `ap-u-flex-wrap`, `ap-u-flex-nowrap`, `ap-u-flex-wrap-reverse`. Pair them with `ap-u-flex` or `ap-u-inline-flex`.
- Main axis: `ap-u-justify-<start|end|center|between|around|evenly>`. Cross axis: `ap-u-align-<start|end|center|baseline|stretch>` (`align-items`), `ap-u-align-self-<auto|start|end|center|baseline|stretch>` and `ap-u-align-content-<start|end|center|between|around|evenly|stretch>`. `start` and `end` follow the flex direction.
- Gaps from the space scale: `ap-u-gap-<step>`, `ap-u-gap-x-<step>` (`column-gap`) and `ap-u-gap-y-<step>` (`row-gap`), with `0` and any step added to `$space`; a single axis wins over both.
- Alignment and gaps work on grid containers too.
