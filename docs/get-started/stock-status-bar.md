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

KOReader's bar can open the skim dialog when you long-press it. Bookends does the same with the bar hidden, as long as your layout has a full-width progress bar to long-press. The setting is **Bookends > Bookends settings > Bottom center tap gesture > Long-press progress bars to skim document**, and it is on by default. It's separate from KOReader's own setting, so changing one doesn't change the other.
