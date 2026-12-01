# Button

Action control in the Design Guide's pill shape. Docs and live states: `site/pages/buttons.html`. Tokens and defaults: `$tokens` in `_button.scss`.

## Markup

```html
<button class="ap-c-button ap-c-button--accent" type="button">Jump</button>
<a class="ap-c-button" href="/crew">Crew</a>
<button class="ap-c-button" type="button">Engage <svg class="ap-c-button__icon" aria-hidden="true">…</svg></button>
<button class="ap-c-button ap-c-button--icon" type="button" aria-label="Next"><svg class="ap-c-button__icon" aria-hidden="true">…</svg></button>
```

## Modifiers

| Modifier | Effect |
| --- | --- |
| none | Secondary: transparent, strong border, accent hover |
| `--accent` | Accent fill, `on-accent` ink |
| `--success`, `--warning`, `--info` | Filled with the tone, Astroprisma Black ink |
| `--danger` | Danger fill, `on-danger` ink |
| `--outline` | With a tone: transparent, border in the tone, label in the text color; alone it uses the accent |
| `--quiet` | No border, neutral subtle hover; ignores the tone |
| `--lg` | 48px tall (there is no `--sm`: inside `data-ap-density="compact"` the default button is 32px) |
| `--icon` | Square, no inline padding (icon only) |
| `--square` | `radius-control` corners |
| `--cut` | Pixel-cut corners, no radius |

Any color works as a tone: set `--ap-button-tone` and `--ap-button-ink` (label on the fill) on a button with a tone modifier, e.g. `style="--ap-button-tone: var(--ap-palette-indigo); --ap-button-ink: var(--ap-palette-white)"` with `--accent`.

## States

- `:hover`, `:active` (1px press), `:focus-visible` (focus ring).
- `aria-pressed="true"`: toggle on.
- `:disabled` or `aria-disabled="true"` (links): disabled colors, no hover.

## Accessibility

- Use `<button type="button">` for actions and `<a>` for navigation.
- Icon-only buttons need `aria-label`; decorative icons get `aria-hidden="true"`.
- The tone never carries meaning alone: the label says it ("Abort", not a red button).
- With a custom tone, pick an ink that reaches 4.5:1 on it.
