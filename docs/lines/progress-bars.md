---
description: Progress bars inside a line of text, and full-width bars across the screen.
---
# Progress bars

Bookends has two kinds of progress bar: one that sits in a line of text, and one that runs across the screen as its own layer. Both come in eight styles:

<div data-be-bars><p>Bordered, Solid, Rounded, Metro, Wave, Radial, Radial hollow and Pacman.</p></div>

## A bar in a line

Add `%bar` to any line, or tap **+ Progress bar** in the line editor. The bar fills the space left on the line and can sit beside text, as in `%book_pct %bar`.

!still bar-style | Bar style, from the line editor

**Bar style…** in the editor sets:

- **Type**: Chapter or Book
- **Chapter ticks** (Book only): off, top level, top 2 levels or all levels
- **Style**: Bordered, Solid, Rounded, Metro, Wave, Radial, Radial hollow or Pacman
- **Fill**: left to right or right to left
- **Thickness**, **Custom colours** and **Markers**

To set a bar's size in the line itself, add it in braces: `%bar{400}` is 400 pixels wide, `%bar{v10}` is 10 pixels high, and `%bar{400v10}` is both.

## Full-width bars

Up to 8 bars, each drawn as its own layer behind the text. Set them up under **Bookends > Full width progress bars**. Each bar has:

- **Enable**, and **Type**: Chapter or Book
- **Anchor**: Top, Bottom, Left or Right. Left and Right give a vertical bar
- **Fill**: left to right, right to left, top to bottom or bottom to top
- **Style**: Solid, Bordered, Rounded, Metro, Wave, Radial, Radial hollow or Pacman
- **Chapter ticks** (Book only): off, top level, top 2 levels or all levels. Ticks for deeper levels are thinner
- **Thickness**, set separately for the read and unread parts, and **Adjust margins**
- **Custom colors and tick marks**
- **Markers**: a mark above or below the bar at the start of this session, where you opened the book, at your bookmarks, or where you started today
- **Position relative to line text**: keeps a top or bottom bar a set distance from the lines of text on that side, not from the screen edge. Text grows and shrinks with the screen, so a bar placed just under a header on one device can land inside the text, or out on the page, on another. This keeps it with the text. **Adjust margins** then sets that distance, and negative values move the bar in towards the text

Long-press a bar in the list to move it up or down, which sets which is drawn on top.

Progress follows the page number, as KOReader's own bar does.
