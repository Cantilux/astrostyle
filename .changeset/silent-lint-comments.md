---
'astrostyle': patch
---

The compiled CSS no longer carries internal `/* stylelint-disable-next-line … */` comments: they are gone from `astrostyle.css`, `core.css` and the CSS that `ap.emit()`, `ap.cq()` and `ap.utilities()` produce in your own stylesheets.
