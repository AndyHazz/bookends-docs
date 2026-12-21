---
description: Choose fonts for Bookends, or use KOReader's font families so presets look right on any device.
---
# Fonts

Set the font for everything under **Bookends > Bookends settings > Default font**, for one line in the [line editor](editor.md), or for part of a line with a [`[font=Name]` tag](formatting.md).

## KOReader's font families

Bookends' font picker includes KOReader's font-family slots: **UI font**, **Serif**, **Sans-serif**, **Monospace**, **Cursive**, and **Fantasy**. Pick a family instead of a specific font, and overlays will use whichever font you have mapped to that slot in **KOReader Settings > Font > Font-family fonts**. This keeps overlay appearance consistent with your document font and makes presets portable across devices - someone sharing a preset that picks "Serif" will have it rendered in *your* serif, not theirs.

If a family slot isn't mapped in KOReader, the overlay falls back to your KOReader UI font. That's the same behaviour KOReader itself uses. If you see overlay text rendering in the UI font when you expected something else, check your KOReader **Font-family fonts** menu and set a mapping for that family.
