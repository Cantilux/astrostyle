---
'astrostyle': minor
---

Tone scale: the same five tones, `--accent`, `--success`, `--warning`, `--danger` and `--info`, on buttons, tags, callouts, toasts, progress bars and meters (#62).

Breaking: `ap-c-button--primary` is renamed `ap-c-button--accent`. Replace the class; the look is unchanged. No other modifier is renamed or removed.

- Buttons: new `--success`, `--warning` and `--info` fills (Astroprisma Black ink) next to `--accent` and `--danger`; new `--outline`, which keeps only the border in the tone (the accent when used alone); `--quiet` now ignores the tone when combined with one. New `--ap-button-tone` and `--ap-button-ink` tokens: set them on a toned button for any color.
- Progress bars and segmented meters: new `--accent` (the default fill, now explicit) and `--info`.
