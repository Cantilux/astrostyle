---
'astrostyle': minor
---

Spacing utilities (#49): margin and padding classes from the space scale, `ap-u-<m|p><side>-<step>`, each with a mobile-first `@<breakpoint>` variant.

- Sides: none for every side, `x` and `y` for the inline and block axes, `t`, `b`, `s` and `e` for block start, block end, inline start and inline end. They set logical properties, so `s` and `e` follow the writing direction.
- Steps: `0`, `xxs` to `xxl` and any step added to `$space`; margins also take `auto` (`ap-u-mx-auto`).
- A single side or axis wins over all sides (`ap-u-p-md ap-u-pt-0`), and a wider breakpoint over a narrower one.
- They are generated with `ap.utilities()`, in the utilities layer, and left out with `$emit-utilities: false`.
