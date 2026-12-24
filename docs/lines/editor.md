---
description: Add, edit, move and style lines in the Bookends line editor.
---
# The line editor

Tap a position in the Bookends menu to see its lines, and tap a line to open it in the editor.

## Managing lines

- Tap **+ Add line** to add a line to the position.
- Tap a line to edit it.
- Long-press a line for **Move up**, **Move down**, **Move to** another position, or **Delete**.
- Saving an empty line removes it.

Each position also has an **Enabled** switch and its own extra margins. Long-pressing a position in the Bookends menu switches it on or off.

## Editing a line

!still line-editor | The line editor, over the page it is changing

Type in the box, or use **Tokens** and **Icons** to insert from a list. Changes show on the page behind the editor as you make them. **Save** keeps them, and **Cancel** puts everything back. Tapping outside the editor doesn't close it.

The buttons under the box style the whole line:

- **Regular**: tap to step through Regular, Bold, Italic and Bold italic
- **Size**: the font size, before the preset's font scale is applied
- **Font...**: choose a font for this line. It shows a ✓ once you have
- **Aa**: tap for uppercase (the button reads **AA** when it is on)
- **All pg**: tap to show the line on all pages, odd pages only (**Odd pg**) or even pages only (**Even pg**)
- The arrows move the line a pixel at a time, or ten if you hold them. **Position** in the middle puts it back
- **+ Progress bar** adds a `%bar` to the line, and **Bar style…** sets how it looks: see [Progress bars](progress-bars.md)

Italic needs a font that has an italic version installed. A font without one stays upright.

## Lines that hide themselves

A line whose tokens all come out empty or zero is hidden. A line that shows only `%highlights highlight(s)` disappears in a book with no highlights.

Tokens that always mean something, such as page numbers, percentages, the clock and time left, never hide a line, and nor does a line with a `%bar` or with no tokens at all.

## Margins and position

Three things set where a line sits:

1. **Margins** for the whole preset: **Bookends > Preset > Adjust margins**
2. **Extra margins** for one position, in that position's menu
3. **The arrows** in the editor, for one line

## When lines run into each other

When text in two positions on the same row would overlap, Bookends cuts one short with an ellipsis. The centre keeps its full text and the left and right are cut first. To reverse that, turn on **Prioritise left/right and truncate long center text**, under **Bookends > Preset**. **Truncation gap between regions**, beside it, sets how much space is kept between them.
