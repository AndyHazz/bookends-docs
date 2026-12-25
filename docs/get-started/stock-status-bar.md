---
description: Hide KOReader's built-in status bar and let Bookends do its job.
---
# Replace KOReader's status bar

Bookends works beside KOReader's own status bar, but it works best without it. Turn it off under **Bookends > Bookends settings > Disable stock status bar**.

- **Can reduce e-ink flicker**: Bookends no longer needs to repaint over the stock footer on page turns
- **Frees screen space**: The stock footer's reserved area is returned to the reading area
- **Avoids duplication**: All stock status bar features (time, battery, progress, pages, etc.) are available as Bookends tokens

Everything the built-in bar shows has a token: see [KOReader's status bar, item by item](../reference/stock-status-bar.md).

## Long-press to skim

KOReader's bar can open the skim dialog when you long-press it. Bookends does the same with the bar hidden: long-press below the text at the bottom of the page, or on a full-width progress bar there. To turn it off, or have a long-press do something else, go to **Bookends > Bookends settings > Bottom center long-press gesture**. It's separate from KOReader's own setting: see [Gestures](../settings/gestures.md#where-a-long-press-works).

In scroll mode, and in PDFs and comics, the page fills the screen, so only the bar responds.
