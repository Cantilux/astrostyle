---
'astrostyle': minor
---

Size scale `sm` / `md` / `lg`, with `md` as the default size of every component (#61).

- Interactive controls take `--lg` and never `--sm`: new `ap-c-input--lg` (inputs, selects and textareas; a combobox copies it from its select) and `ap-c-pagination--lg`, next to the existing `ap-c-button--lg`.
- Non-interactive elements take `--sm`: new `ap-c-tag--sm`, `ap-c-kbd--sm` (new `--ap-kbd-font-size` token), `ap-c-meter--sm` and `ap-c-progress--sm`, next to the existing `ap-c-spinner--sm`.
- New size token `--ap-size-control-sm` (32px) and density regions: `data-ap-density="compact"` on any element shrinks every control in its subtree to 32px, still above the 24px WCAG 2.2 target size. The new `$densities` setting lists what each region remaps and adds regions.
- No modifier is renamed or removed.
