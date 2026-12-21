---
description: Progress bars inside a line of text, and full-width bars across the screen.
---
# Progress bars

Bookends has two kinds of progress bar: one that sits in a line of text, and one that runs across the screen as its own layer.

## A bar in a line

Add `%bar` to any line. The bar fills the space left on the line and can sit beside text, as in `%book_pct %bar`. The bar controls in the line editor set:

- **Type**: Chapter, Book, Book+ (top-level ticks), Book++ (top 2 level ticks)
- **Style**: Border, Solid, Round, Metro, Wave, Radial, Hollow

To give a bar a fixed width, add a limit in pixels: `%bar{400}`.

## Full-width bars

Up to 8 independent progress bars rendered as dedicated layers behind text. Configure via **Full width progress bars** in the Bookends menu.

- **Anchor**: Top, Bottom, Left (vertical), Right (vertical)
- **Fill direction**: Left to right, Right to left, Top to bottom, Bottom to top
- **Style**: Solid, Bordered, Rounded, Metro, Wave, Radial, Radial hollow
- **Chapter ticks**: Off, Top level, Top 2 levels (book type only)
- **Thickness** and **margins** with real-time nudge adjustment
- **Position relative to line text**: keep a top or bottom bar a set distance from the lines of text on that side, instead of a fixed distance from the screen edge. Text grows and shrinks with the screen, so a bar placed just under a header on one device can land inside the text, or out on the page, on another; this keeps it with the text. **Adjust margins** then sets that distance, and negative values move the bar in towards the text

Progress on EPUB documents updates smoothly per screen turn using pixel-level position tracking. Chapter tick marks vary in thickness by TOC depth.
