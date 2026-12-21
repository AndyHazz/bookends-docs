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

KOReader's bar opens the skim dialog when you long-press it. Bookends keeps that working with the bar hidden: long-press under the text at the bottom of the page, or on any progress bar. The setting is **Bookends > Bookends settings > Bottom center tap gesture > Long-press the status bar to skim document**, and it is on by default.

In scroll mode, and in PDFs and comics, the page fills the screen, so only progress bars respond.
